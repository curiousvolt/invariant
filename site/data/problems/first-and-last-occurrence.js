export default {
  slug: 'first-and-last-occurrence',
  topic: 'binary-search',
  title: 'First and last occurrence',
  summary: 'In a sorted list, find the first and the last position of `target`. Return `[-1, -1]` if it is not there.',
  defaultInput: { nums: [1, 4, 4, 4, 4, 7, 9, 9], target: 4 },
  extraInputs: [{ nums: [3], target: 3 }, { nums: [3], target: 2 }, { nums: [6, 6, 6], target: 6 }],
  makeInput() {
    const n = 7 + Math.floor(Math.random() * 2);
    let x = 1 + Math.floor(Math.random() * 3);
    const nums = Array.from({ length: n }, () => (x += Math.random() < 0.55 ? 0 : 1 + Math.floor(Math.random() * 3)));
    const target = Math.random() < 0.8 ? nums[Math.floor(Math.random() * n)] : nums[n - 1] + 1;
    return { nums, target };
  },
  expected({ nums, target }) {
    return [nums.indexOf(target), nums.lastIndexOf(target)];
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <algorithm>',
    'int main() {',
    '  auto ref = [](const vector<int>& a, int t) {',
    '    vector<int> r = {-1, -1};',
    '    for (int i = 0; i < (int)a.size(); ++i) if (a[i] == t) { if (r[0] < 0) r[0] = i; r[1] = i; }',
    '    return r;',
    '  };',
    '  vector<pair<vector<int>, int>> fixed = {{{}, 1}, {{4}, 4}, {{4}, 3}, {{4}, 5}, {{2, 2, 2}, 2}, {{5, 7, 7, 8, 8, 10}, 8}, {{5, 7, 7, 8, 8, 10}, 6}};',
    '  for (auto& f : fixed) if (firstAndLast(f.first, f.second) != ref(f.first, f.second)) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a(rand() % 40);',
    '    for (int& x : a) x = rand() % 16 - 8;',
    '    sort(a.begin(), a.end());',
    '    for (int x = -10; x <= 10; ++x) if (firstAndLast(a, x) != ref(a, x)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'One small search, asked twice, gives you both ends of a block.',
    uses: [
      { title: 'All entries of one day', detail: 'In a log sorted by date, two searches give the first and the last line of a day, however many lines there are.' },
      { title: 'Counting copies', detail: 'Last minus first plus one is the number of copies, without counting them.' }
    ]
  },
  story: {
    title: 'The end of one block is the start of the next',
    text: 'You do not need a second kind of search for the last position. The last $4$ stands just before the first number that is $5$ or more. So ask the same question for `target + 1` and step back one place. C++ has both searches built in as `lower_bound` and `upper_bound`.'
  },
  guessFirst: {
    question: 'You find one copy of the target with an ordinary binary search and then walk left and right to the ends of the block. When is that a bad plan for a list of a million numbers?',
    choices: [
      'When nearly all the numbers are the same',
      'When the target is not in the list',
      'When the target is the first number'
    ],
    correctIndex: 0,
    explanation: 'Then the walk crosses nearly a million places, and the speed of halving is lost. Two searches need about $40$ looks, whatever the block looks like.'
  },
  onlyOneNote: 'Walking through the whole list works, and so does finding one copy and walking outwards, but both can take $n$ steps. Asking for the two edges directly is the idea worth learning.',
  approaches: [
    {
      id: 'two-lower-bounds',
      name: 'Two lower bounds',
      wasteful: null,
      idea: 'Write a search for the first position with a number of at least $x$. Use it for `target` to find the start of the block, and for `target + 1` to find the place just after it.',
      hasCallStack: false,
      pseudo: [
        'procedure firstAtLeast(nums, x):',
        '  low = 0',
        '  high = length of nums',
        '  while low < high:',
        '    mid = low + (high - low) / 2',
        '    if nums[mid] >= x:',
        '      high = mid',
        '    else:',
        '      low = mid + 1',
        '  return low',
        'procedure firstAndLast(nums, target):',
        '  first = firstAtLeast(nums, target)',
        '  after = firstAtLeast(nums, target + 1)',
        '  if first == after:',
        '    return [-1, -1]',
        '  return [first, after - 1]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int firstAtLeast(const vector<int>& nums, long long x) {',
        '    int low = 0;',
        '    int high = static_cast<int>(nums.size());',
        '    while (low < high) {',
        '        int mid = low + (high - low) / 2;',
        '        if (nums[mid] >= x) {',
        '            high = mid;',
        '        } else {',
        '            low = mid + 1;',
        '        }',
        '    }',
        '    return low;',
        '}',
        '',
        'vector<int> firstAndLast(const vector<int>& nums, int target) {',
        '    int first = firstAtLeast(nums, target);',
        '    int after = firstAtLeast(nums, target + 1LL);',
        '    if (first == after) {',
        '        return {-1, -1};',
        '    }',
        '    return {first, after - 1};',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'All the $4$s stand together in one block. Which two places describe the block?',
          answer: 'Where it begins, and where the next larger number begins.',
          choices: [
            { text: 'Its first place and the first place after it', why: 'Both are places where a yes-or-no question turns, so both can be searched by halving.', right: true },
            { text: 'Its middle and its length', why: 'You know neither of them yet.' },
            { text: 'Any one of its $4$s', why: 'One copy does not say how far the block goes.' }
          ],
          code: ['find where the block of target begins and where it has just ended'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'You need two searches. What is the same in both?',
          answer: 'Everything except the number asked for. So write it once, as a function with `x` as a parameter.',
          choices: [
            { text: 'Everything except the number asked for', why: 'One function, called with two different numbers.', right: true },
            { text: 'Nothing, the second one goes backwards', why: 'Both can ask for the first number that is large enough.' },
            { text: 'Only the first look', why: 'All the steps follow the same rule.' }
          ],
          code: ['procedure firstAtLeast(nums, x):', '  halve until one place is left', '', 'call it for the start and for the place after the end'],
          added: [0, 1, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You look for the first $4$ and the middle number is $4$. What next?',
          answer: 'Keep this place and look left. There may be an earlier $4$.',
          choices: [
            { text: 'Look left, but keep this place', why: 'It could be the first one, or there could be an earlier one.', right: true },
            { text: 'Stop, a $4$ is found', why: 'It need not be the first.' },
            { text: 'Look right', why: 'Later copies cannot be the first.' }
          ],
          code: ['procedure firstAtLeast(nums, x):', '  while more than one place is left:', '    mid = low + (high - low) / 2', '    if nums[mid] >= x:', '      high = mid', '    else:', '      low = mid + 1'],
          added: [1, 2, 3, 4, 5, 6]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'The first $4$ is at position $1$, and the first number of at least $5$ is at position $5$. Where is the last $4$?',
          answer: 'At position $4$, one before the place where larger numbers begin.',
          choices: [
            { text: 'At position $4$', why: 'Everything from $1$ to $4$ is at least $4$ and below $5$.', right: true },
            { text: 'At position $5$', why: 'That one is already $5$ or more.' },
            { text: 'You need a third search', why: 'The two places are enough.' }
          ],
          code: ['procedure firstAtLeast(nums, x):', '  low = 0', '  high = length of nums', '  while low < high:', '    mid = low + (high - low) / 2', '    if nums[mid] >= x:', '      high = mid', '    else:', '      low = mid + 1', '  return low', 'procedure firstAndLast(nums, target):', '  first = firstAtLeast(nums, target)', '  after = firstAtLeast(nums, target + 1)', '  return [first, after - 1]'],
          added: [1, 2, 9, 10, 11, 12, 13]
        },
        {
          label: '5. The decision (condition)',
          question: 'How do you notice that the target is not in the list?',
          answer: 'Both searches end at the same place, so the block is empty.',
          choices: [
            { text: 'Both searches give the same place', why: 'There is nothing that is at least `target` and below `target + 1`.', right: true },
            { text: 'The first search gives $-1$', why: 'It always gives a place from $0$ to the length.' },
            { text: 'The first search gives the length', why: 'That happens only if all numbers are too small. The target can also be missing in the middle.' }
          ],
          code: ['procedure firstAtLeast(nums, x):', '  low = 0', '  high = length of nums', '  while low < high:', '    mid = low + (high - low) / 2', '    if nums[mid] >= x:', '      high = mid', '    else:', '      low = mid + 1', '  return low', 'procedure firstAndLast(nums, target):', '  first = firstAtLeast(nums, target)', '  after = firstAtLeast(nums, target + 1)', '  if first == after:', '    return [-1, -1]', '  return [first, after - 1]'],
          added: [13, 14]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The target is the largest number in the list, and it is the last one. What does the second search return?',
          answer: 'The length of the list. One less is the last position, so nothing special is needed.',
          choices: [
            { text: 'The length of the list', why: 'Nothing is at least `target + 1`, and the place after the end says so.', right: true },
            { text: '$-1$', why: 'This search never returns a negative place.' },
            { text: 'The last position', why: 'The number there is not large enough.' }
          ],
          code: ['procedure firstAtLeast(nums, x):', '  low = 0', '  high = length of nums', '  while low < high:', '    mid = low + (high - low) / 2', '    if nums[mid] >= x:', '      high = mid', '    else:', '      low = mid + 1', '  return low', 'procedure firstAndLast(nums, target):', '  first = firstAtLeast(nums, target)', '  after = firstAtLeast(nums, target + 1)', '  if first == after:', '    return [-1, -1]', '  return [first, after - 1]'],
          added: [2]
        }
      ],
      generateSteps({ nums, target }) {
        const items = nums.map((val, id) => ({ id, val }));
        const n = nums.length;
        const steps = [];
        const notes = [];
        let asks = 0;
        const push = (o) => steps.push({ items: items.map((it) => ({ ...it })), trays: [{ label: 'found so far', items: notes.map((val, id) => ({ id: `n${id}`, val })), active: [] }], ...o });
        const search = (x, callLine, cppCall, limit) => {
          let low = 0;
          let high = n;
          const view = () => ({
            sorted: items.map((_, i) => i).filter((i) => i < low || i > high),
            ...(low < high ? { range: [low, Math.min(high, n - 1)] } : {}),
            pointers: low === high ? (low < n ? { 'low, high': low } : {}) : high < n ? { low, high } : { low }
          });
          push({ say: `Search for the first number that is at least ${x}.`, vars: { x, low, high }, pseudoLine: [callLine, 1, 2], cppLine: [cppCall, 4, 5], ...view() });
          while (low < high) {
            const mid = low + Math.floor((high - low) / 2);
            const v = nums[mid];
            const yes = v >= x;
            if (asks < limit && mid > low) {
              asks++;
              push({
                say: `The middle is position ${mid}, which holds ${v}.`,
                ask: {
                  q: `You want the first number that is at least ${x}, and the middle number is ${v}. What do you do?`,
                  choices: [
                    { text: 'Look left, and keep this place', why: yes ? `${v} is large enough, but it may not be the first.` : `${v} is too small.`, right: yes },
                    { text: 'Look right, without this place', why: yes ? `${v} is large enough, so the first such number is not after it.` : `${v} and everything before it is too small.`, right: !yes },
                    { text: 'Stop and return this place', why: yes ? 'An earlier number may be large enough too.' : `${v} is not at least ${x}.` }
                  ]
                },
                vars: { x, low, high, mid }, pseudoLine: 4, cppLine: 7, active: [mid], special: { [mid]: 'mid' }, ...view()
              });
            }
            if (yes) high = mid;
            else low = mid + 1;
            push({ say: yes ? `${v} is at least ${x}. high becomes ${high}.` : `${v} is less than ${x}. low becomes ${low}.`, vars: { x, low, high, mid }, pseudoLine: yes ? [5, 6] : [7, 8], cppLine: yes ? [8, 9] : [10, 11], compare: [mid], ...view() });
          }
          return low;
        };
        const first = search(target, 11, 18, 2);
        notes.push(`first: ${first}`);
        push({ say: `The first number that is at least ${target} would be at position ${first}.`, vars: { first }, pseudoLine: [9, 11], cppLine: [14, 18], active: first < n ? [first] : [] });
        const after = search(target + 1, 12, 19, 4);
        notes.push(`after: ${after}`);
        push({ say: `The first number that is at least ${target + 1} would be at position ${after}.`, vars: { first, after }, pseudoLine: [9, 12], cppLine: [14, 19], active: after < n ? [after] : [] });
        if (first === after) {
          push({ say: `Both places are ${first}, so no ${target} lies between them. Return [-1, -1].`, vars: { first, after }, pseudoLine: [13, 14], cppLine: [20, 21], result: [-1, -1] });
        } else {
          push({ say: `The block of ${target} runs from position ${first} to position ${after - 1}.`, vars: { first, after }, pseudoLine: 15, cppLine: 23, found: Array.from({ length: after - first }, (_, i) => first + i), result: [first, after - 1] });
        }
        return steps;
      }
    }
  ],
  slips: [
    'Returning `after` itself as the last position. It is one place too far.',
    'Finding one copy and walking outwards, which is slow for a long block.',
    'Not checking for a missing target. The two places would then give a last position before the first.'
  ],
  quiz: [
    {
      q: 'The list is [2, 2, 5] and the target is $3$. What do the two searches return?',
      choices: [
        { text: '$2$ and $2$, so the answer is [-1, -1]', why: '5 is the first number that is at least 3, and also the first that is at least 4.', right: true },
        { text: '$1$ and $2$, so the answer is [1, 1]', why: 'Position 1 holds 2, which is less than 3.' },
        { text: '$3$ and $3$, so the answer is [-1, -1]', why: '5 is at least 3, so the search stops at position 2.' }
      ]
    },
    {
      q: 'The answer is [6, 9]. How many copies of the target are there?',
      choices: [
        { text: '$4$', why: 'Positions 6, 7, 8 and 9.', right: true },
        { text: '$3$', why: '$9 - 6$ leaves out one end.' },
        { text: '$10$', why: 'The copies begin at position 6, not 0.' }
      ]
    },
    {
      q: 'The list holds numbers with decimals, such as $4.5$. Which part of this method breaks?',
      choices: [
        { text: 'Searching for `target + 1`', why: 'Numbers such as 4.5 lie between 4 and 5. Search for "larger than target" there.', right: true },
        { text: 'Taking the middle position', why: 'Positions are still whole numbers.' },
        { text: 'Searching for `target`', why: 'The first number that is at least the target is still well defined.' }
      ]
    }
  ],
  cost: {
    time: '$O(\\log n)$',
    timeExplain: 'Two searches, each halving the list. For a million numbers that is about $40$ looks.',
    space: '$O(1)$',
    spaceExplain: 'A few positions, however long the block is.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/first-and-last-occurrence',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/last-occurrence-in-a-sorted-array'
  }
};
