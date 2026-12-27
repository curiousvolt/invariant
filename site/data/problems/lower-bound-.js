export default {
  slug: 'lower-bound-',
  topic: 'binary-search',
  title: 'Lower Bound',
  summary: 'In a sorted list, find the first position whose number is at least `target`. If every number is smaller, return the length of the list.',
  defaultInput: { nums: [1, 3, 3, 6, 6, 6, 9, 12], target: 6 },
  extraInputs: [{ nums: [5], target: 5 }, { nums: [5], target: 9 }, { nums: [2, 2, 2], target: 2 }],
  makeInput() {
    const n = 7 + Math.floor(Math.random() * 2);
    let x = Math.floor(Math.random() * 4);
    const nums = Array.from({ length: n }, () => (x += Math.floor(Math.random() * 4)));
    return { nums, target: nums[0] + Math.floor(Math.random() * (nums[n - 1] - nums[0] + 2)) };
  },
  expected({ nums, target }) {
    let i = 0;
    while (i < nums.length && nums[i] < target) i++;
    return i;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <algorithm>',
    'int main() {',
    '  auto ok = [](const vector<int>& a, int t) { return firstAtLeast(a, t) == (int)(lower_bound(a.begin(), a.end(), t) - a.begin()); };',
    '  vector<pair<vector<int>, int>> fixed = {{{}, 1}, {{4}, 4}, {{4}, 3}, {{4}, 5}, {{2, 2, 2}, 2}, {{2, 2, 2}, 3}, {{1, 5, 5, 9}, 5}, {{-7, -7, 0}, -8}};',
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
    hook: 'Most binary searches do not ask "is it there?". They ask "where does it begin to be true?".',
    uses: [
      { title: 'Next bus', detail: 'The times are sorted. The first bus at or after $9{:}15$ is a lower bound, even if no bus leaves at exactly $9{:}15$.' },
      { title: 'Where to insert', detail: 'It is the place where a new number can go in so that the list stays sorted.' }
    ]
  },
  story: {
    title: 'A row of no, no, no, yes, yes',
    text: 'Ask every number "are you at least $6$?". In a sorted list the answers are a row of no followed by a row of yes. There is only one place where no turns into yes, and that place is the lower bound. The same picture works for speeds, capacities and days, which is why this small search is worth knowing by heart.'
  },
  guessFirst: {
    question: 'The list is $[1, 3, 3, 6, 6, 6, 9]$. What is the lower bound of $4$?',
    choices: [
      'Position $3$, where the first $6$ is',
      'There is none, because $4$ is not in the list',
      'Position $2$, where the last $3$ is'
    ],
    correctIndex: 0,
    explanation: 'The question is only which number is the first that is at least $4$. That is the first $6$. The target does not have to be in the list.'
  },
  onlyOneNote: 'Walking from the left until a number is large enough is right too, and is a plain linear search. The halving version is what this lesson is about.',
  approaches: [
    {
      id: 'first-yes',
      name: 'Find the first yes',
      wasteful: null,
      idea: 'Keep the part where the first yes can still be. If the middle number says yes, the first yes is there or further left. If it says no, it is further right.',
      hasCallStack: false,
      pseudo: [
        'low = 0',
        'high = length of nums',
        'while low < high:',
        '  mid = low + (high - low) / 2',
        '  if nums[mid] >= target:',
        '    high = mid',
        '  else:',
        '    low = mid + 1',
        'return low'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int firstAtLeast(const vector<int>& nums, int target) {',
        '    int low = 0;',
        '    int high = static_cast<int>(nums.size());',
        '    while (low < high) {',
        '        int mid = low + (high - low) / 2;',
        '        if (nums[mid] >= target) {',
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
          question: 'Books stand in order of their price. You want the first one that costs at least $6$. You look at one in the middle, and it costs $9$. What do you know?',
          answer: 'It would do, but there may be an earlier one. The first one is here or to the left.',
          choices: [
            { text: 'The first one is here or further left', why: 'This one fits, so nothing to its right can be the first.', right: true },
            { text: 'This is the answer', why: 'An earlier book may cost $6$, $7$ or $8$.' },
            { text: 'The first one is further right', why: 'Books to the right come later, and this one already fits.' }
          ],
          code: ['find the place where "is it at least target?" turns from no to yes'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What do you do again and again?',
          answer: 'Ask the middle number the yes-or-no question and keep the half with the turning point.',
          choices: [
            { text: 'Ask the middle, keep the half with the turning point', why: 'The turning point is always in just one of the halves.', right: true },
            { text: 'Ask the middle, stop at the first yes', why: 'A yes does not mean it is the first yes.' },
            { text: 'Ask the first number, then the second', why: 'That is walking, not halving.' }
          ],
          code: ['repeat until one place is left:', '  ask the middle number', '  keep the half with the turning point'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The middle number says no. Where can the first yes be?',
          answer: 'Strictly to the right of the middle. The middle itself is out.',
          choices: [
            { text: 'To the right of the middle', why: 'The middle and all before it say no.', right: true },
            { text: 'At the middle or to the right', why: 'The middle has just said no.' },
            { text: 'To the left of the middle', why: 'Numbers to the left are no larger, so they say no too.' }
          ],
          code: ['repeat until one place is left:', '  mid = low + (high - low) / 2', '  if nums[mid] >= target: look left, and keep mid', '  else: look right, without mid'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'All numbers may be smaller than the target. So which places are possible answers for a list of length $8$?',
          answer: '$0$ to $8$. Place $8$, just after the end, means that there is no yes at all. So `high` starts at $8$.',
          choices: [
            { text: '$0$ to $8$', why: 'The place after the last number stands for "none is large enough".', right: true },
            { text: '$0$ to $7$', why: 'Then you could not say that every number is too small.' },
            { text: '$1$ to $8$', why: 'The very first number may already be large enough.' }
          ],
          code: ['low = 0', 'high = length of nums', 'repeat until one place is left:', '  mid = low + (high - low) / 2', '  if nums[mid] >= target: look left, and keep mid', '  else: look right, without mid'],
          added: [0, 1]
        },
        {
          label: '5. The decision (condition)',
          question: 'The middle number says yes. Do you set `high` to `mid` or to `mid - 1`?',
          answer: 'To `mid`. The middle itself may be the first yes, so it has to stay possible.',
          choices: [
            { text: 'To `mid`', why: 'It fits, so it could be the answer.', right: true },
            { text: 'To `mid - 1`', why: 'If the middle was the first yes, you have just thrown it away.' },
            { text: 'To `low`', why: 'You do not know anything about the places in between.' }
          ],
          code: ['low = 0', 'high = length of nums', 'repeat until one place is left:', '  mid = low + (high - low) / 2', '  if nums[mid] >= target:', '    high = mid', '  else:', '    low = mid + 1'],
          added: [4, 5, 6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why does the loop end at `low == high`, and is `low <= high` wrong here?',
          answer: 'When they are equal, one place is left and it is the answer. With `<=` the middle would be that same place, `high = mid` would change nothing, and the loop would never end.',
          choices: [
            { text: 'One place is left, and with `<=` it could loop for ever', why: '`high = mid` does not make a part of one place any smaller.', right: true },
            { text: 'It makes no difference', why: 'It does: the loop can get stuck.' },
            { text: 'With `<` the last place is never checked', why: 'It needs no check. All the others are ruled out.' }
          ],
          code: ['low = 0', 'high = length of nums', 'while low < high:', '  mid = low + (high - low) / 2', '  if nums[mid] >= target:', '    high = mid', '  else:', '    low = mid + 1', 'return low'],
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
        push({ say: `Find the first number that is at least ${target}. The answer can be any place from 0 to ${n}.`, vars: { target, low, high }, pseudoLine: [0, 1], cppLine: [4, 5], pointers: ptr() });
        let asks = 0;
        while (low < high) {
          const mid = low + Math.floor((high - low) / 2);
          const v = nums[mid];
          const yes = v >= target;
          if (asks < 3 && mid > low) {
            asks++;
            push({
              say: `The middle place is ${mid}. It holds ${v}.`,
              ask: {
                q: `${v} is in the middle, at position ${mid}, and you want the first number that is at least ${target}. Where can it be?`,
                choices: [
                  { text: `At position ${mid} or further left`, why: yes ? `${v} fits, so nothing further right can be the first.` : `${v} is smaller than ${target}, and so is everything to its left.`, right: yes },
                  { text: `Further right than position ${mid}`, why: yes ? `${v} already fits, so later ones cannot be the first.` : `${v} and everything before it is too small.`, right: !yes },
                  { text: `Only at position ${mid}`, why: yes ? 'An earlier number may fit as well.' : `${v} does not even fit.` }
                ]
              },
              vars: { target, low, high, mid }, pseudoLine: 3, cppLine: 7, active: [mid], pointers: ptr(), special: { [mid]: 'mid' }
            });
          }
          if (yes) {
            high = mid;
            push({ say: `${v} is at least ${target}: yes. Keep position ${mid} and drop what is after it. high becomes ${high}.`, vars: { target, low, high, mid }, pseudoLine: [4, 5], cppLine: [8, 9], compare: [mid], pointers: ptr(), special: { [mid]: 'yes' } });
          } else {
            low = mid + 1;
            push({ say: `${v} is smaller than ${target}: no. Drop it and everything before it. low becomes ${low}.`, vars: { target, low, high, mid }, pseudoLine: [6, 7], cppLine: [10, 11], compare: [mid], pointers: ptr(), special: { [mid]: 'no' } });
          }
        }
        push({ say: low < n ? `One place is left: position ${low}, which holds ${nums[low]}.` : `Every number is smaller than ${target}. The answer is ${n}, the place after the end.`, vars: { target, low, high }, pseudoLine: 8, cppLine: 14, found: low < n ? [low] : [], result: low });
        return steps;
      }
    }
  ],
  slips: [
    'Starting with `high = n - 1`, so "none is large enough" can never be answered.',
    'Writing `high = mid - 1` after a yes, which can throw the answer away.',
    'Mixing two styles: `high = mid` belongs with `while low < high`, not with `<=`.'
  ],
  quiz: [
    {
      q: 'What is the lower bound of $2$ in [2, 2, 2]?',
      choices: [
        { text: '$0$', why: 'The first number is already at least 2.', right: true },
        { text: '$2$', why: 'That is the last 2, not the first.' },
        { text: '$1$', why: 'That is the middle one. An earlier 2 exists.' }
      ]
    },
    {
      q: 'What is the lower bound of $10$ in [1, 4, 7]?',
      choices: [
        { text: '$3$', why: 'All numbers are too small, so the answer is the length of the list.', right: true },
        { text: '$2$', why: 'Position 2 holds 7, which is less than 10.' },
        { text: '$-1$', why: 'This search answers with a place where 10 could go, not with "missing".' }
      ]
    },
    {
      q: 'You have the lower bound $p$ of `target`. How do you check whether `target` itself is in the list?',
      choices: [
        { text: 'Check that $p$ is inside the list and `nums[p]` equals `target`', why: 'If it is there, its first copy is exactly at $p$.', right: true },
        { text: 'Check that $p$ is not $-1$', why: 'The lower bound is never $-1$.' },
        { text: 'Search again with another method', why: 'One comparison is enough.' }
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
    practice: 'https://takeuforward.org/practice/dsa/lower-bound-',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search/lower-bound-in-sorted-array'
  }
};
