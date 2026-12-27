export default {
  slug: 'upper-bound',
  topic: 'binary-search',
  title: 'Upper Bound',
  summary: 'In a sorted list, find the first position whose number is larger than `target`. If no number is larger, return the length of the list.',
  defaultInput: { nums: [2, 4, 4, 4, 7, 8, 8, 11], target: 4 },
  extraInputs: [{ nums: [5], target: 5 }, { nums: [5], target: 1 }, { nums: [2, 2, 2], target: 2 }],
  makeInput() {
    const n = 7 + Math.floor(Math.random() * 2);
    let x = 1 + Math.floor(Math.random() * 4);
    const nums = Array.from({ length: n }, () => (x += Math.floor(Math.random() * 4)));
    return { nums, target: nums[0] - 1 + Math.floor(Math.random() * (nums[n - 1] - nums[0] + 2)) };
  },
  expected({ nums, target }) {
    let i = nums.length;
    while (i > 0 && nums[i - 1] > target) i--;
    return i;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <algorithm>',
    'int main() {',
    '  auto ok = [](const vector<int>& a, int t) { return firstLarger(a, t) == (int)(upper_bound(a.begin(), a.end(), t) - a.begin()); };',
    '  vector<pair<vector<int>, int>> fixed = {{{}, 1}, {{4}, 4}, {{4}, 3}, {{4}, 5}, {{2, 2, 2}, 2}, {{2, 2, 2}, 1}, {{1, 5, 5, 9}, 5}, {{-7, -7, 0}, -7}};',
    '  for (auto& f : fixed) if (!ok(f.first, f.second)) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a(rand() % 40);',
    '    for (int& x : a) x = rand() % 30 - 15;',
    '    sort(a.begin(), a.end());',
    '    for (int x = -17; x <= 17; ++x) if (!ok(a, x)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Change one sign in the lower bound, and you find where a value ends instead of where it begins.',
    uses: [
      { title: 'How many are at most this', detail: 'In a sorted list of marks, the upper bound of $40$ is exactly the number of students with $40$ or less.' },
      { title: 'Counting copies', detail: 'Upper bound minus lower bound is how many times a value appears.' }
    ]
  },
  story: {
    title: 'The two edges of a block',
    text: 'Equal numbers in a sorted list stand together as one block. The lower bound is the first position of the block. The upper bound is the first position after it. If the value is not in the list, the block is empty and both bounds are the same place.'
  },
  guessFirst: {
    question: 'In a sorted list, the lower bound of $7$ is $12$ and its upper bound is $15$. How many $7$s are there?',
    choices: ['$4$', '$2$', '$3$'],
    correctIndex: 2,
    explanation: 'They stand at positions $12$, $13$ and $14$. Position $15$ is the first one after them, so the difference $15 - 12$ is the count.'
  },
  onlyOneNote: 'It is the same search as "Lower Bound" with a different question, so one approach is all there is to show.',
  approaches: [
    {
      id: 'first-larger',
      name: 'Find the first larger number',
      wasteful: null,
      idea: 'Ask the middle number "are you larger than the target?". After a yes, look left and keep the middle. After a no, look right without it.',
      hasCallStack: false,
      pseudo: [
        'low = 0',
        'high = length of nums',
        'while low < high:',
        '  mid = low + (high - low) / 2',
        '  if nums[mid] > target:',
        '    high = mid',
        '  else:',
        '    low = mid + 1',
        'return low'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int firstLarger(const vector<int>& nums, int target) {',
        '    int low = 0;',
        '    int high = static_cast<int>(nums.size());',
        '    while (low < high) {',
        '        int mid = low + (high - low) / 2;',
        '        if (nums[mid] > target) {',
        '            high = mid;',
        '        } else {',
        '            low = mid + 1;',
        '        }',
        '    }',
        '    return low;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'The lower bound asks "are you at least $4$?". Which question finds the place just after the last $4$?',
          answer: '"Are you larger than $4$?" The first yes is just after the last $4$.',
          choices: [
            { text: '"Are you larger than $4$?"', why: 'All the $4$s say no, and the next number says yes.', right: true },
            { text: '"Are you equal to $4$?"', why: 'The answers would be no, yes, no. Halving needs a single turning point.' },
            { text: '"Are you smaller than $4$?"', why: 'That turns at the first $4$, not after the last one.' }
          ],
          code: ['find the place where "is it larger than target?" turns from no to yes'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How many places are still possible after each question?',
          answer: 'About half as many as before. The loop goes on until one is left.',
          choices: [
            { text: 'About half as many', why: 'Each answer rules out one side of the middle.', right: true },
            { text: 'One fewer', why: 'That would be walking through the list.' },
            { text: 'As many as there are copies of the target', why: 'Copies play no part in the halving.' }
          ],
          code: ['repeat until one place is left:', '  ask the middle number', '  keep the half with the turning point'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The target is $4$ and the middle number is $4$. Which way do you go?',
          answer: 'To the right. $4$ is not larger than $4$, so it says no.',
          choices: [
            { text: 'To the right', why: 'The first larger number comes after every $4$.', right: true },
            { text: 'To the left', why: 'That is what the lower bound does with an equal number.' },
            { text: 'Nowhere, you have found it', why: 'You are looking for the first number above $4$, not for $4$.' }
          ],
          code: ['repeat until one place is left:', '  mid = low + (high - low) / 2', '  if nums[mid] > target: look left, and keep mid', '  else: look right, without mid'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why does `high` start at the length of the list and not at the last position?',
          answer: 'Because the target may be the largest number. Then the answer is the place after the end.',
          choices: [
            { text: 'The answer can be the place after the end', why: 'That happens when no number is larger than the target.', right: true },
            { text: 'So that the last number is looked at twice', why: 'One look at a number is always enough.' },
            { text: 'It is a mistake, since `nums[high]` does not exist', why: '`mid` is always smaller than `high`, so `nums[high]` is never read.' }
          ],
          code: ['low = 0', 'high = length of nums', 'repeat until one place is left:', '  mid = low + (high - low) / 2', '  if nums[mid] > target: look left, and keep mid', '  else: look right, without mid'],
          added: [0, 1]
        },
        {
          label: '5. The decision (condition)',
          question: 'Exactly one sign differs between lower and upper bound. Which one?',
          answer: '`>=` in the lower bound becomes `>` in the upper bound. It decides what an equal number does.',
          choices: [
            { text: '`>=` becomes `>`', why: 'Equal numbers now say no and are left behind.', right: true },
            { text: '`low < high` becomes `low <= high`', why: 'The loop is the same in both.' },
            { text: '`mid + 1` becomes `mid`', why: 'Then the loop could get stuck.' }
          ],
          code: ['low = 0', 'high = length of nums', 'repeat until one place is left:', '  mid = low + (high - low) / 2', '  if nums[mid] > target:', '    high = mid', '  else:', '    low = mid + 1'],
          added: [4, 5, 6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The target is smaller than every number. What comes back?',
          answer: '$0$. The very first number is already larger.',
          choices: [
            { text: '$0$', why: 'The first yes is at the start of the list.', right: true },
            { text: '$-1$', why: 'Positions start at $0$, and the first number fits.' },
            { text: 'The length of the list', why: 'That is the answer when no number is larger.' }
          ],
          code: ['low = 0', 'high = length of nums', 'while low < high:', '  mid = low + (high - low) / 2', '  if nums[mid] > target:', '    high = mid', '  else:', '    low = mid + 1', 'return low'],
          added: [2, 8]
        }
      ],
      generateSteps({ nums, target }) {
        const items = nums.map((val, id) => ({ id, val }));
        const n = nums.length;
        const steps = [];
        let low = 0;
        let high = n;
        const push = (o) => steps.push({
          items: items.map((it) => ({ ...it })),
          sorted: items.map((_, i) => i).filter((i) => i < low || i > high),
          ...(low < high ? { range: [low, Math.min(high, n - 1)] } : {}),
          ...o
        });
        const ptr = () => (low === high ? (low < n ? { 'low, high': low } : {}) : high < n ? { low, high } : { low });
        push({ say: `Find the first number that is larger than ${target}. The answer can be any place from 0 to ${n}.`, vars: { target, low, high }, pseudoLine: [0, 1], cppLine: [4, 5], pointers: ptr() });
        let asks = 0;
        while (low < high) {
          const mid = low + Math.floor((high - low) / 2);
          const v = nums[mid];
          const yes = v > target;
          if (asks < 3) {
            asks++;
            push({
              say: `The middle place is ${mid}. It holds ${v}.`,
              ask: {
                q: `The target is ${target} and the middle number is ${v}. Which half do you keep?`,
                choices: [
                  { text: `The left half, with position ${mid}`, why: yes ? `${v} is larger, so the first larger number is here or before it.` : v === target ? `${v} is equal to the target, not larger.` : `${v} is smaller than the target.`, right: yes },
                  { text: `The right half, without position ${mid}`, why: yes ? `${v} is larger already, so nothing after it can be the first.` : `${v} is not larger than ${target}, and neither is anything before it.`, right: !yes },
                  { text: 'Both halves', why: 'The list is sorted, so one half can always be ruled out.' }
                ]
              },
              vars: { target, low, high, mid }, pseudoLine: 3, cppLine: 7, active: [mid], pointers: ptr(), special: { [mid]: 'mid' }
            });
          }
          if (yes) {
            high = mid;
            push({ say: `${v} is larger than ${target}: yes. Keep position ${mid} and drop what is after it. high becomes ${high}.`, vars: { target, low, high, mid }, pseudoLine: [4, 5], cppLine: [8, 9], compare: [mid], pointers: ptr(), special: { [mid]: 'yes' } });
          } else {
            low = mid + 1;
            push({ say: `${v} is not larger than ${target}: no. Drop it and everything before it. low becomes ${low}.`, vars: { target, low, high, mid }, pseudoLine: [6, 7], cppLine: [10, 11], compare: [mid], pointers: ptr(), special: { [mid]: 'no' } });
          }
        }
        push({ say: low < n ? `One place is left: position ${low}, which holds ${nums[low]}.` : `No number is larger than ${target}. The answer is ${n}, the place after the end.`, vars: { target, low, high }, pseudoLine: 8, cppLine: 14, found: low < n ? [low] : [], result: low });
        return steps;
      }
    }
  ],
  slips: [
    'Using `>=`, which gives the lower bound.',
    'Thinking that the upper bound is the last copy of the target. It is one place after it.',
    'Reading `nums[answer]` without checking that the answer is inside the list.'
  ],
  quiz: [
    {
      q: 'What is the upper bound of $4$ in [1, 4, 4, 9]?',
      choices: [
        { text: '$3$', why: 'The first number above 4 is the 9 at position 3.', right: true },
        { text: '$2$', why: 'That is the last 4.' },
        { text: '$1$', why: 'That is the lower bound.' }
      ]
    },
    {
      q: 'For which target are the lower and the upper bound the same in [2, 5, 5, 8]?',
      choices: [
        { text: '$6$', why: 'It is not in the list, so there is no block between the two. Both are 3.', right: true },
        { text: '$5$', why: 'They are 1 and 3, because there are two 5s.' },
        { text: '$8$', why: 'They are 3 and 4.' }
      ]
    },
    {
      q: 'You have a function for the first number that is at least $x$, and all numbers are whole. How do you get the upper bound of $7$ from it?',
      choices: [
        { text: 'Ask it for $8$', why: 'For whole numbers, larger than 7 means at least 8.', right: true },
        { text: 'Ask it for $7$ and add $1$', why: 'That is wrong when 7 appears twice or not at all.' },
        { text: 'Ask it for $6$', why: 'That finds the first number from 6 upwards.' }
      ]
    }
  ],
  cost: {
    time: '$O(\\log n)$',
    timeExplain: 'Each question halves the places that are still possible.',
    space: '$O(1)$',
    spaceExplain: 'Three positions, however long the list is.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/upper-bound',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search/upper-bound-in-sorted-array'
  }
};
