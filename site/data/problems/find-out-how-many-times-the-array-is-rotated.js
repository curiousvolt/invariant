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
  slug: 'find-out-how-many-times-the-array-is-rotated',
  topic: 'binary-search',
  title: 'Find Out How Many Times the Array Is Rotated',
  summary: 'A sorted list of different numbers was turned to the right several times: each time, the last number moved to the front. How many turns were made? (Less than the length of the list.)',
  defaultInput: { nums: [6, 8, 9, 1, 2, 3, 5] },
  extraInputs: [{ nums: [1] }, { nums: [1, 2, 3, 4] }, { nums: [2, 3, 4, 1] }],
  makeInput() {
    const n = 6 + Math.floor(Math.random() * 3);
    let v = 0;
    const a = Array.from({ length: n }, () => (v += 1 + Math.floor(Math.random() * 4)));
    const c = Math.floor(Math.random() * n);
    return { nums: [...a.slice(c), ...a.slice(0, c)] };
  },
  expected({ nums }) {
    let a = [...nums].sort((x, y) => x - y);
    for (let k = 0; ; k++) {
      if (a.every((x, i) => x === nums[i])) return k;
      a = [a.at(-1), ...a.slice(0, -1)];
    }
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    int n = 1 + rand() % 12, v = -10, k = rand() % n;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = v += 1 + rand() % 4;',
    '    rotate(a.begin(), a.begin() + (n - k) % n, a.end());',
    '    if (countTurns(a) != k) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Somebody turned the list while you were not looking. The list itself tells you how often.',
    uses: [
      { title: 'Reading a dial', detail: 'Where does the zero stand now? That is how far the dial was turned.' },
      { title: 'Putting things back', detail: 'Once you know the number of turns, you can turn the list back.' }
    ]
  },
  story: {
    title: 'Follow the smallest number',
    text: 'In the sorted list, the smallest number stands at position $0$. Each turn to the right moves it one place further. After $k$ turns it stands at position $k$. So the question is not about turns at all: where is the smallest number? And that you can find by halving.'
  },
  guessFirst: {
    question: 'The smallest number stands at position $4$, counted from $0$. How many turns were made?',
    choices: ['$4$', '$3$', '$5$'],
    correctIndex: 0,
    explanation: 'It began at position $0$ and moved one place with each turn.'
  },
  onlyOneNote: 'This is the search for the smallest number, only the answer is its position. So the same single way is used.',
  approaches: [
    {
      id: 'place-of-the-smallest',
      name: 'Find the place of the smallest number',
      wasteful: null,
      idea: 'Halve the list by comparing the middle with the last number, until one place is left. This place is the number of turns.',
      hasCallStack: false,
      pseudo: [
        'procedure countTurns(nums):',
        '  low = 0',
        '  high = length of nums - 1',
        '  while low < high:',
        '    mid = (low + high) // 2',
        '    if nums[mid] > nums[high]:',
        '      low = mid + 1',
        '    else:',
        '      high = mid',
        '  return low'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int countTurns(const vector<int>& nums) {',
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
        '    return low;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which number shows how far the list was turned?',
          answer: 'The smallest one. Its position is the number of turns.',
          choices: [
            { text: 'The smallest number', why: 'It started at position $0$.', right: true },
            { text: 'The largest number', why: 'It works too, but it starts at the end, so you must add $1$.' },
            { text: 'The middle number', why: 'You do not know where it stood before.' }
          ],
          code: ['number of turns = position of the smallest number'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Halve the list and keep the part with the smallest number.',
          choices: [
            { text: 'Look at the middle and drop one half', why: 'Until one place is left.', right: true },
            { text: 'Turn the list back once and test whether it is sorted', why: 'Each test takes $n$ steps.' },
            { text: 'Compare neighbours until one is smaller', why: 'That can take $n$ steps.' }
          ],
          code: ['while more than one place is left:', '  keep the half that holds the smallest number'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you decide on a half?',
          answer: 'Compare the middle number with the last one of what is left.',
          choices: [
            { text: 'Larger than the last: go right. Otherwise: go left', why: 'A larger number shows that the list falls behind it.', right: true },
            { text: 'Smaller than the first: go right', why: 'Then the break is on the left.' },
            { text: 'Always go to the longer half', why: 'Both halves are about the same length.' }
          ],
          code: ['while more than one place is left:', '  middle > last: the smallest is behind the middle', '  otherwise: it is the middle or before it'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you keep at the end?',
          answer: 'The place where `low` and `high` meet.',
          choices: [
            { text: '`low`, which is the position itself', why: 'You do not even need the number.', right: true },
            { text: '`nums[low]`', why: 'That is the smallest number, not the number of turns.' },
            { text: 'The number of rounds', why: 'It only tells how often you halved.' }
          ],
          code: ['procedure countTurns(nums):', '  low = 0', '  high = length of nums - 1', '  while low < high:', '    mid = (low + high) // 2', '    nums[mid] > nums[high]: low = mid + 1, otherwise high = mid'],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'The middle number may be the smallest. Which line makes sure that it is kept?',
          answer: '`high = mid`.',
          choices: [
            { text: '`high = mid`, without $-1$', why: 'So the middle stays among the places that are left.', right: true },
            { text: '`low = mid + 1`', why: 'That line is used only when the middle is too large.' },
            { text: '`return low`', why: 'It would come too late.' }
          ],
          code: ['procedure countTurns(nums):', '  low = 0', '  high = length of nums - 1', '  while low < high:', '    mid = (low + high) // 2', '    if nums[mid] > nums[high]:', '      low = mid + 1', '    else:', '      high = mid', '  return low'],
          added: [5, 6, 7, 8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list was not turned at all. What comes out?',
          answer: '$0$, since the smallest number is still in front.',
          choices: [
            { text: '$0$', why: 'The search always goes left.', right: true },
            { text: 'The length of the list', why: 'That many turns would give the same list, but the answer must be less.' },
            { text: '$-1$', why: 'Zero turns is a normal case.' }
          ],
          code: ['procedure countTurns(nums):', '  low = 0', '  high = length of nums - 1', '  while low < high:', '    mid = (low + high) // 2', '    if nums[mid] > nums[high]:', '      low = mid + 1', '    else:', '      high = mid', '  return low'],
          added: [9]
        }
      ],
      generateSteps({ nums }) {
        const steps = [];
        let low = 0;
        let high = nums.length - 1;
        let asks = 0;
        const push = (mid, o) => steps.push(half(nums, low, high, mid, { vars: { low, high }, ...o }));
        push(-1, { say: 'With each turn the smallest number moves one place to the right. Find its place.', pseudoLine: [1, 2], cppLine: [4, 5] });
        while (low < high) {
          const mid = Math.floor((low + high) / 2);
          const [v, last] = [nums[mid], nums[high]];
          const o = { say: `The middle number is ${v}, the last one is ${last}.`, pseudoLine: [3, 4], cppLine: [6, 7] };
          if (asks < 3) {
            asks++;
            o.ask = ask(`Place ${mid} holds ${v}, the last place ${high} holds ${last}. Which places are left?`, [`${mid + 1} to ${high}`, v > last ? 'The list falls behind the middle.' : 'From the middle to the end it only rises.', v > last], [`${low} to ${mid}`, v > last ? 'The smallest number stands behind the middle.' : 'The middle itself may be the smallest.', v < last], [`${low} to ${mid - 1}`, v > last ? 'The smallest number stands behind the middle.' : 'The middle itself may be the smallest.']);
          }
          push(mid, o);
          if (v > last) low = mid + 1;
          else high = mid;
          push(-1, { say: v > last ? `${v} is larger than ${last}, so go right.` : `${v} is smaller than ${last}, so go left and keep the middle.`, ...(v > last ? { pseudoLine: [5, 6], cppLine: [8, 9] } : { pseudoLine: [7, 8], cppLine: [10, 11] }) });
        }
        push(-1, { say: `The smallest number ${nums[low]} stands at place ${low}. So there ${low === 1 ? 'was 1 turn' : `were ${low} turns`}.`, pseudoLine: 9, cppLine: 14, found: [low], result: low });
        return steps;
      }
    }
  ],
  slips: [
    'Returning the smallest number instead of its position.',
    'Counting turns to the left. Here the last number moves to the front.',
    'Throwing away the middle when it may be the smallest.'
  ],
  quiz: [
    {
      q: '`7 9 11 12 5`: how many turns?',
      choices: [
        { text: '$4$', why: 'The $5$ stands at position $4$.', right: true },
        { text: '$1$', why: 'One turn to the right would give `12 5 7 9 11`.' },
        { text: '$5$', why: 'Positions are counted from $0$.' }
      ]
    },
    {
      q: 'The list has $n$ numbers. Would you notice $n$ turns?',
      choices: [
        { text: 'You would not', why: 'The list looks as if it had never been turned.', right: true },
        { text: 'You would, the smallest is at the end', why: 'After $n$ turns it is back in front.' },
        { text: 'You would, there are two breaks', why: 'There is never more than one.' }
      ]
    },
    {
      q: 'The turns had gone to the left instead. $p$ is the position of the smallest number and is not $0$. How many turns were made?',
      choices: [
        { text: '$n - p$', why: 'Turning left by $n - p$ gives the same list as turning right by $p$.', right: true },
        { text: '$p$', why: 'That is right for turns to the right.' },
        { text: '$p - 1$', why: 'One less has no meaning here.' }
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
    practice: 'https://takeuforward.org/practice/dsa/find-out-how-many-times-the-array-is-rotated',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/rotation-count-sorted-array'
  }
};
