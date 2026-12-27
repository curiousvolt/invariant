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
  slug: 'search-in-rotated-sorted-array-i',
  topic: 'binary-search',
  title: 'Search in Rotated Sorted Array I',
  summary: 'A sorted list of different numbers was cut at some place, and the two parts were swapped, like `4 5 6 7 0 1 2`. Find the position of a target, or $-1$ if it is not there.',
  defaultInput: { nums: [4, 5, 6, 7, 0, 1, 2], target: 0 },
  extraInputs: [{ nums: [1], target: 0 }, { nums: [3, 1], target: 1 }, { nums: [5, 6, 7, 1, 2, 3], target: 4 }],
  makeInput() {
    const n = 6 + Math.floor(Math.random() * 3);
    let v = 0;
    const a = Array.from({ length: n }, () => (v += 1 + Math.floor(Math.random() * 4)));
    const c = Math.floor(Math.random() * n);
    const nums = [...a.slice(c), ...a.slice(0, c)];
    return { nums, target: Math.random() < 0.8 ? nums[Math.floor(Math.random() * n)] : 1 + Math.floor(Math.random() * v) };
  },
  expected({ nums, target }) {
    return nums.indexOf(target);
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 3000; ++t) {',
    '    int n = 1 + rand() % 12, v = 0;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = v += 1 + rand() % 3;',
    '    rotate(a.begin(), a.begin() + rand() % n, a.end());',
    '    int target = rand() % (v + 2);',
    '    auto it = find(a.begin(), a.end(), target);',
    '    if (findPlace(a, target) != (it == a.end() ? -1 : it - a.begin())) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The list is no longer sorted, only nearly. Can you still throw away half of it with each look?',
    uses: [
      { title: 'Ring buffers', detail: 'Many devices write their records in a circle. The newest entry stands right before the oldest, just like here.' },
      { title: 'Days of the year', detail: 'A school year starts in the middle of the calendar: the months rise, jump once, and rise again.' }
    ]
  },
  story: {
    title: 'One half is always in order',
    text: 'Look at the middle number. There is only one break in the list, so it cannot be on both sides. One half is therefore completely sorted. For that half you can say at once whether the target lies in it: just compare with its two ends. If it does, go there. If not, it can only be in the other half. Either way one half is gone.'
  },
  guessFirst: {
    question: 'The list is `7 9 1 3 5`, with `1` in the middle. Which half is sorted?',
    choices: ['The left one, `7 9 1`', 'The right one, `1 3 5`', 'Neither of them'],
    correctIndex: 1,
    explanation: 'From $7$ to $1$ the numbers do not rise, so the break is on the left. The right half has no break.'
  },
  onlyOneNote: 'You could first search the break and then the target, with two searches. One search that asks "which half is sorted?" does it all.',
  approaches: [
    {
      id: 'sorted-half',
      name: 'Ask which half is sorted',
      wasteful: null,
      idea: 'Compare the first number of what is left with the middle one. That tells you which half is sorted. Then test whether the target lies between the ends of that half.',
      hasCallStack: false,
      pseudo: [
        'procedure findPlace(nums, target):',
        '  low = 0',
        '  high = length of nums - 1',
        '  while low <= high:',
        '    mid = (low + high) // 2',
        '    if nums[mid] == target:',
        '      return mid',
        '    if nums[low] <= nums[mid]:',
        '      if nums[low] <= target and target < nums[mid]:',
        '        high = mid - 1',
        '      else:',
        '        low = mid + 1',
        '    else:',
        '      if nums[mid] < target and target <= nums[high]:',
        '        low = mid + 1',
        '      else:',
        '        high = mid - 1',
        '  return -1'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int findPlace(const vector<int>& nums, int target) {',
        '    int low = 0;',
        '    int high = (int)nums.size() - 1;',
        '    while (low <= high) {',
        '        int mid = low + (high - low) / 2;',
        '        if (nums[mid] == target) {',
        '            return mid;',
        '        }',
        '        if (nums[low] <= nums[mid]) {',
        '            if (nums[low] <= target && target < nums[mid]) {',
        '                high = mid - 1;',
        '            } else {',
        '                low = mid + 1;',
        '            }',
        '        } else {',
        '            if (nums[mid] < target && target <= nums[high]) {',
        '                low = mid + 1;',
        '            } else {',
        '                high = mid - 1;',
        '            }',
        '        }',
        '    }',
        '    return -1;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You cut the list in the middle. What is true about the two halves?',
          answer: 'At least one of them is sorted.',
          choices: [
            { text: 'One half is always sorted', why: 'The numbers jump down at only one place, and that place lies in one half.', right: true },
            { text: 'Both are always sorted', why: 'One of them may contain the break.' },
            { text: 'The left one is always sorted', why: 'The break can lie on either side.' }
          ],
          code: ['there is one break, so at least one half is sorted'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Look at the middle, decide on one half, forget the other.',
          choices: [
            { text: 'Halve what is left until the target is found or nothing is left', why: 'As in an ordinary search by halving.', right: true },
            { text: 'Turn the list back first', why: 'That already takes $n$ steps.' },
            { text: 'Compare the target with each number', why: 'The order would not be used at all.' }
          ],
          code: ['while something is left:', '  look at the middle; if it is the target, done', '  keep the half that can hold the target'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you use the sorted half?',
          answer: 'Test whether the target lies between its two ends.',
          choices: [
            { text: 'In between: go there. Otherwise: go to the other half', why: 'Only for a sorted half do the ends tell you what is inside.', right: true },
            { text: 'Test the half with the break first', why: 'Its ends tell you little.' },
            { text: 'Always go to the sorted half', why: 'The target may be in the other one.' }
          ],
          code: ['while something is left:', '  look at the middle; if it is the target, done', '  find out which half is sorted', '  target between the ends of that half: keep it, else keep the other'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How do you see that the left half is sorted?',
          answer: 'Its first number is not larger than the middle one.',
          choices: [
            { text: '`nums[low] <= nums[mid]`', why: 'With a break in between, the first number would be larger.', right: true },
            { text: '`nums[low] <= nums[high]`', why: 'That tells you whether the whole rest is sorted.' },
            { text: '`nums[mid] <= target`', why: 'That says nothing about the order.' }
          ],
          code: ['procedure findPlace(nums, target):', '  low = 0', '  high = length of nums - 1', '  while low <= high:', '    mid = (low + high) // 2', '    if nums[mid] == target:', '      return mid', '    left half sorted: test the target against its ends', '    otherwise: test it against the ends of the right half'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'The left half is sorted from $4$ to $7$. The target is $0$. Where do you go?',
          answer: 'To the right half, for $0$ is not between $4$ and $7$.',
          choices: [
            { text: 'To the right', why: 'What is not between the ends cannot be in a sorted half.', right: true },
            { text: 'To the left, because $0$ is smaller than $7$', why: 'It is also smaller than $4$, where the half begins.' },
            { text: 'Nowhere, $0$ is missing', why: 'The other half has not been looked at.' }
          ],
          code: ['procedure findPlace(nums, target):', '  low = 0', '  high = length of nums - 1', '  while low <= high:', '    mid = (low + high) // 2', '    if nums[mid] == target:', '      return mid', '    if nums[low] <= nums[mid]:', '      if nums[low] <= target and target < nums[mid]:', '        high = mid - 1', '      else:', '        low = mid + 1', '    else:', '      if nums[mid] < target and target <= nums[high]:', '        low = mid + 1', '      else:', '        high = mid - 1', '  return -1'],
          added: [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why is it `<=` in `nums[low] <= nums[mid]`?',
          answer: 'With one or two numbers left, `low` and `mid` can be the same place.',
          choices: [
            { text: 'Because `low` may be equal to `mid`', why: 'Then the left half is one number, and that is sorted.', right: true },
            { text: 'Because the list has equal numbers', why: 'All numbers differ here.' },
            { text: 'To find the target earlier', why: 'The test decides only which half is sorted.' }
          ],
          code: ['procedure findPlace(nums, target):', '  low = 0', '  high = length of nums - 1', '  while low <= high:', '    mid = (low + high) // 2', '    if nums[mid] == target:', '      return mid', '    if nums[low] <= nums[mid]:', '      if nums[low] <= target and target < nums[mid]:', '        high = mid - 1', '      else:', '        low = mid + 1', '    else:', '      if nums[mid] < target and target <= nums[high]:', '        low = mid + 1', '      else:', '        high = mid - 1', '  return -1'],
          added: [7, 17]
        }
      ],
      generateSteps({ nums, target }) {
        const steps = [];
        let low = 0;
        let high = nums.length - 1;
        let asks = 0;
        const push = (mid, o) => steps.push(half(nums, low, high, mid, { vars: { target, low, high }, ...o }));
        push(-1, { say: `Search for ${target}. The list rises, with one break at most.`, pseudoLine: [1, 2], cppLine: [4, 5] });
        while (low <= high) {
          const mid = Math.floor((low + high) / 2);
          const v = nums[mid];
          if (v === target) {
            push(mid, { say: `The middle number is ${v}. That is the target.`, pseudoLine: [5, 6], cppLine: [8, 9], found: [mid], result: mid });
            return steps;
          }
          const left = nums[low] <= v;
          const inside = left ? nums[low] <= target && target < v : v < target && target <= nums[high];
          const [a, b] = left ? [nums[low], v] : [v, nums[high]];
          const o = { say: `The middle number is ${v}, not the target. The ${left ? 'left' : 'right'} half is sorted, from ${a} to ${b}.`, ...(left ? { pseudoLine: 7, cppLine: 11 } : { pseudoLine: 12, cppLine: 17 }) };
          if (asks < 3 && low < high) {
            asks++;
            const goLeft = left === inside;
            o.ask = ask(`The ${left ? 'left' : 'right'} half is sorted and goes from ${a} to ${b}. The target is ${target}. Where do you go on?`, ['To the left of the middle', goLeft ? (left ? `${target} lies between ${a} and ${b}.` : `${target} does not lie between ${a} and ${b}.`) : left ? `${target} does not lie between ${a} and ${b}.` : `${target} lies between ${a} and ${b}, on the right.`, goLeft], ['To the right of the middle', goLeft ? (left ? `${target} lies between ${a} and ${b}, on the left.` : `${target} does not lie between ${a} and ${b}.`) : left ? `${target} does not lie between ${a} and ${b}.` : `${target} lies between ${a} and ${b}.`, !goLeft], ['Both halves must be searched', 'The sorted half tells you which one can be left out.']);
          }
          push(mid, o);
          if (left === inside) {
            high = mid - 1;
            push(-1, { say: `${target} is ${left ? '' : 'not '}between ${a} and ${b}. Keep the left half.`, ...(left ? { pseudoLine: [8, 9], cppLine: [12, 13] } : { pseudoLine: [15, 16], cppLine: [20, 21] }) });
          } else {
            low = mid + 1;
            push(-1, { say: `${target} is ${left ? 'not ' : ''}between ${a} and ${b}. Keep the right half.`, ...(left ? { pseudoLine: [10, 11], cppLine: [14, 15] } : { pseudoLine: [13, 14], cppLine: [18, 19] }) });
          }
        }
        push(-1, { say: `Nothing is left. ${target} is not in the list.`, pseudoLine: 17, cppLine: 25, result: -1 });
        return steps;
      }
    }
  ],
  slips: [
    'Comparing the target only with the middle, as in a fully sorted list.',
    'Leaving out the end in `target <= nums[high]`, so that the last number is missed.',
    'Writing `<` instead of `<=` when testing the left half.'
  ],
  quiz: [
    {
      q: 'The list is `6 7 8 1 2 3 4`. The middle number is $1$ and the target is $7$. Where do you go?',
      choices: [
        { text: 'To the left', why: 'The right half goes from $1$ to $4$, and $7$ is not in there.', right: true },
        { text: 'To the right', why: '$7$ is larger than $1$, but the right half ends with $4$.' },
        { text: 'Nowhere, it is found', why: 'The middle holds $1$.' }
      ]
    },
    {
      q: 'The list was not cut at all. Does the method still work?',
      choices: [
        { text: 'It does', why: 'Then both halves are always sorted, and it is an ordinary search.', right: true },
        { text: 'It does not', why: 'There does not have to be a break.' },
        { text: 'Only if the target is in the left half', why: 'The right half works just as well.' }
      ]
    },
    {
      q: 'Why would equal numbers cause trouble?',
      choices: [
        { text: 'With `3 1 3 3 3` the first and the middle number are equal, and you cannot tell which half is sorted', why: 'That case has a lesson of its own.', right: true },
        { text: 'Equal numbers cannot be sorted', why: 'They can.' },
        { text: 'The target would be found too early', why: 'Finding it is never a problem.' }
      ]
    }
  ],
  cost: {
    time: '$O(\\log n)$',
    timeExplain: 'Each look removes half of what is left.',
    space: '$O(1)$',
    spaceExplain: 'Three positions.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/search-in-rotated-sorted-array-i',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search/search-in-rotated-sorted-array'
  }
};
