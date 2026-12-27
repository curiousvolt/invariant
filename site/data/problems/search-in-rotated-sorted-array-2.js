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
  slug: 'search-in-rotated-sorted-array-2',
  topic: 'binary-search',
  title: 'Search in Rotated Sorted Array II',
  summary: 'A sorted list was cut at some place and its two parts were swapped. Numbers may appear several times. Find out whether a target is in the list.',
  defaultInput: { nums: [3, 1, 2, 3, 3, 3, 3], target: 1 },
  extraInputs: [{ nums: [1], target: 0 }, { nums: [2, 2, 2], target: 2 }, { nums: [2, 5, 6, 0, 0, 1, 2], target: 3 }],
  makeInput() {
    const n = 6 + Math.floor(Math.random() * 3);
    const a = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 5)).sort((x, y) => x - y);
    const c = Math.floor(Math.random() * n);
    return { nums: [...a.slice(c), ...a.slice(0, c)], target: 1 + Math.floor(Math.random() * 5) };
  },
  expected({ nums, target }) {
    return nums.includes(target);
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 4000; ++t) {',
    '    int n = 1 + rand() % 12;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = rand() % 5;',
    '    sort(a.begin(), a.end());',
    '    rotate(a.begin(), a.begin() + rand() % n, a.end());',
    '    int target = rand() % 6;',
    '    if (isThere(a, target) != (find(a.begin(), a.end(), target) != a.end())) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: '`3 1 3 3 3`. First, middle and last are all $3$. On which side is the break? You cannot know.',
    uses: [
      { title: 'Honest limits', detail: 'Some inputs hide what you need to know. Then a careful step is better than a wrong guess.' },
      { title: 'Data with repeats', detail: 'Real records have equal values all the time: the same price, the same hour.' }
    ]
  },
  story: {
    title: 'When you cannot tell, take a small step',
    text: 'Usually the first and the middle number tell you which half is sorted. But if the first, the middle and the last number are all equal, they tell you nothing. Then drop only the two ends. That is safe: both are equal to the middle number, and that was not the target. After this small step you try again.'
  },
  guessFirst: {
    question: 'First, middle and last number are all $5$. The target is $2$. What may you throw away safely?',
    choices: ['The left half', 'The right half', 'Only the first and the last number'],
    correctIndex: 2,
    explanation: 'The $2$ could hide on either side. But the two ends are $5$, so they are not the target.'
  },
  onlyOneNote: 'This is the search from the lesson before, with one more case. The new case is all there is to learn here.',
  approaches: [
    {
      id: 'shrink-when-unsure',
      name: 'Drop both ends when unsure',
      wasteful: null,
      idea: 'Search as before. If first, middle and last number are equal, move both ends inwards by one place and look again.',
      hasCallStack: false,
      pseudo: [
        'procedure isThere(nums, target):',
        '  low = 0',
        '  high = length of nums - 1',
        '  while low <= high:',
        '    mid = (low + high) // 2',
        '    if nums[mid] == target:',
        '      return true',
        '    if nums[low] == nums[mid] and nums[mid] == nums[high]:',
        '      low = low + 1',
        '      high = high - 1',
        '    else if nums[low] <= nums[mid]:',
        '      if nums[low] <= target and target < nums[mid]:',
        '        high = mid - 1',
        '      else:',
        '        low = mid + 1',
        '    else:',
        '      if nums[mid] < target and target <= nums[high]:',
        '        low = mid + 1',
        '      else:',
        '        high = mid - 1',
        '  return false'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'bool isThere(const vector<int>& nums, int target) {',
        '    int low = 0;',
        '    int high = (int)nums.size() - 1;',
        '    while (low <= high) {',
        '        int mid = low + (high - low) / 2;',
        '        if (nums[mid] == target) {',
        '            return true;',
        '        }',
        '        if (nums[low] == nums[mid] && nums[mid] == nums[high]) {',
        '            low++;',
        '            high--;',
        '        } else if (nums[low] <= nums[mid]) {',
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
        '    return false;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What goes wrong in the old search when numbers repeat?',
          answer: 'If first, middle and last are equal, you cannot tell which half is sorted.',
          choices: [
            { text: 'The test for the sorted half can mislead', why: 'In `3 1 3 3 3` the left half looks sorted but holds the break.', right: true },
            { text: 'The middle can no longer be found', why: 'Positions are not affected.' },
            { text: 'The target may be found twice', why: 'One find is enough.' }
          ],
          code: ['usually one half is known to be sorted; with three equal numbers you cannot tell'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Look at the middle, then keep a half or drop the two ends.',
          choices: [
            { text: 'In each round something is thrown away', why: 'Usually half, in the unclear case two numbers.', right: true },
            { text: 'Always throw away half', why: 'In the unclear case that would be a guess.' },
            { text: 'Always drop the two ends', why: 'That is safe but slow.' }
          ],
          code: ['while something is left:', '  middle is the target: done', '  unclear: drop both ends', '  otherwise: keep the half that can hold the target'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Why is it safe to drop both ends in the unclear case?',
          answer: 'They are equal to the middle number, and that is not the target.',
          choices: [
            { text: 'Neither of them can be the target', why: 'The middle was tested just before.', right: true },
            { text: 'The ends are always the largest numbers', why: 'They can be any number.' },
            { text: 'The target always lies in the middle', why: 'It can lie anywhere between.' }
          ],
          code: ['while something is left:', '  middle is the target: done', '  first = middle = last: low = low + 1, high = high - 1', '  left half sorted: test its ends; otherwise test the ends of the right half'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What must be compared to recognise the unclear case?',
          answer: 'The first, the middle and the last number of what is left.',
          choices: [
            { text: 'All three must be equal', why: 'If one of them differs, you can tell which half is sorted.', right: true },
            { text: 'Only the first and the last', why: 'With a different middle everything is clear.' },
            { text: 'All numbers that are left', why: 'That would take as long as a plain search.' }
          ],
          code: ['procedure isThere(nums, target):', '  low = 0', '  high = length of nums - 1', '  while low <= high:', '    mid = (low + high) // 2', '    if nums[mid] == target:', '      return true', '    if nums[low] == nums[mid] and nums[mid] == nums[high]:', '      low = low + 1', '      high = high - 1', '    otherwise as before: find the sorted half and test the target against its ends'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
        },
        {
          label: '5. The decision (condition)',
          question: 'First and middle are equal, but the last number is smaller. Which half is sorted?',
          answer: 'The left one, and all its numbers are equal.',
          choices: [
            { text: 'The left half', why: 'The numbers fall somewhere on the right, so the break is there.', right: true },
            { text: 'The right half', why: 'It ends with a smaller number than it starts, so it holds the break.' },
            { text: 'You cannot tell', why: 'You can, because the last number differs.' }
          ],
          code: ['procedure isThere(nums, target):', '  low = 0', '  high = length of nums - 1', '  while low <= high:', '    mid = (low + high) // 2', '    if nums[mid] == target:', '      return true', '    if nums[low] == nums[mid] and nums[mid] == nums[high]:', '      low = low + 1', '      high = high - 1', '    else if nums[low] <= nums[mid]:', '      if nums[low] <= target and target < nums[mid]:', '        high = mid - 1', '      else:', '        low = mid + 1', '    else:', '      if nums[mid] < target and target <= nums[high]:', '        low = mid + 1', '      else:', '        high = mid - 1', '  return false'],
          added: [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'All numbers are equal and the target is missing. How many rounds are there?',
          answer: 'About $n / 2$.',
          choices: [
            { text: 'About half as many as there are numbers', why: 'Each round drops only two numbers.', right: true },
            { text: 'About $\\log n$', why: 'Halving is never possible here.' },
            { text: 'One', why: 'One look cannot rule out all others.' }
          ],
          code: ['procedure isThere(nums, target):', '  low = 0', '  high = length of nums - 1', '  while low <= high:', '    mid = (low + high) // 2', '    if nums[mid] == target:', '      return true', '    if nums[low] == nums[mid] and nums[mid] == nums[high]:', '      low = low + 1', '      high = high - 1', '    else if nums[low] <= nums[mid]:', '      if nums[low] <= target and target < nums[mid]:', '        high = mid - 1', '      else:', '        low = mid + 1', '    else:', '      if nums[mid] < target and target <= nums[high]:', '        low = mid + 1', '      else:', '        high = mid - 1', '  return false'],
          added: [7, 8, 9]
        }
      ],
      generateSteps({ nums, target }) {
        const steps = [];
        let low = 0;
        let high = nums.length - 1;
        let asks = 0;
        const push = (mid, o) => steps.push(half(nums, low, high, mid, { vars: { target, low, high }, ...o }));
        push(-1, { say: `Is ${target} in the list? Numbers may repeat.`, pseudoLine: [1, 2], cppLine: [4, 5] });
        while (low <= high) {
          const mid = Math.floor((low + high) / 2);
          const v = nums[mid];
          if (v === target) {
            push(mid, { say: `The middle number is ${v}. That is the target.`, pseudoLine: [5, 6], cppLine: [8, 9], found: [mid], result: true });
            return steps;
          }
          const same = nums[low] === v && v === nums[high];
          const left = nums[low] <= v;
          const o = { say: `The first number is ${nums[low]}, the middle ${v}, the last ${nums[high]}.`, pseudoLine: [3, 4], cppLine: [6, 7] };
          if (asks < 3 && high - low > 1) {
            asks++;
            o.ask = ask(`First ${nums[low]}, middle ${v}, last ${nums[high]}. What do you know?`, ['The left half is sorted', same ? 'It looks so, but a break could hide in it.' : left ? `It rises from ${nums[low]} to ${v}, so the break is not there.` : `It goes from ${nums[low]} down to ${v}.`, !same && left], ['The right half is sorted', same ? 'It looks so, but a break could hide in it.' : left ? `This cannot be read off here. What is certain is the other half.` : `The break is on the left, so the right half rises from ${v} to ${nums[high]}.`, !same && !left], ['You cannot tell which half is sorted', same ? 'All three are equal, so the break can be on either side.' : 'The three numbers are not all equal, so you can tell.', same]);
          }
          push(mid, o);
          if (same) {
            low++;
            high--;
            push(-1, { say: `All three are ${v}. Drop only the two ends.`, pseudoLine: [7, 8, 9], cppLine: [11, 12, 13] });
          } else if (left) {
            const inside = nums[low] <= target && target < v;
            const say = `The left half is sorted, from ${nums[low]} to ${v}. ${target} is ${inside ? '' : 'not '}in there. Keep the ${inside ? 'left' : 'right'} half.`;
            if (inside) high = mid - 1;
            else low = mid + 1;
            push(-1, { say, pseudoLine: [10, 11, 12, 13, 14], cppLine: [14, 15, 16, 17, 18] });
          } else {
            const inside = v < target && target <= nums[high];
            const say = `The right half is sorted, from ${v} to ${nums[high]}. ${target} is ${inside ? '' : 'not '}in there. Keep the ${inside ? 'right' : 'left'} half.`;
            if (inside) low = mid + 1;
            else high = mid - 1;
            push(-1, { say, pseudoLine: [15, 16, 17, 18, 19], cppLine: [20, 21, 22, 23, 24] });
          }
        }
        push(-1, { say: `Nothing is left. ${target} is not in the list.`, pseudoLine: 20, cppLine: 28, result: false });
        return steps;
      }
    }
  ],
  slips: [
    'Dropping only one end, or a whole half, in the unclear case.',
    'Testing the unclear case before testing the middle number.',
    'Promising $O(\\log n)$. With many equal numbers it can take $O(n)$.'
  ],
  quiz: [
    {
      q: 'Which list makes this search slow?',
      choices: [
        { text: '`7 7 7 7 7 7 7` with target $3$', why: 'Each round is unclear and drops only two numbers.', right: true },
        { text: '`1 2 3 4 5 6 7` with target $3$', why: 'Here halving always works.' },
        { text: '`5 6 7 1 2 3 4` with target $3$', why: 'All numbers differ, so it is always clear.' }
      ]
    },
    {
      q: 'Could any method be much faster in the worst case?',
      choices: [
        { text: 'It could not', why: 'In a list of equal numbers with one other number hidden, you may have to look at almost all of them.', right: true },
        { text: 'It could, with a better test', why: 'Looking at an equal number never tells you where the other one hides.' },
        { text: 'It could, if you turn the list back first', why: 'That takes $n$ steps itself.' }
      ]
    },
    {
      q: 'Why must the middle number be tested first?',
      choices: [
        { text: 'Then you know that the equal ends are not the target either', why: 'Only this makes dropping them safe.', right: true },
        { text: 'It makes the numbers sorted', why: 'Testing changes nothing.' },
        { text: 'The order does not matter', why: 'Without the test you could drop the target.' }
      ]
    }
  ],
  cost: {
    time: '$O(\\log n)$, at worst $O(n)$',
    timeExplain: 'Usually each look halves what is left. With many equal numbers each round may remove only two.',
    space: '$O(1)$',
    spaceExplain: 'Three positions.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/search-in-rotated-sorted-array-2',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search/search-in-rotated-sorted-array-ii'
  }
};
