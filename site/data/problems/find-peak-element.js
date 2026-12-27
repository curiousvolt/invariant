// A question on a step: [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c) => c !== right).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

const tiles = (list) => list.map((val, id) => ({ id, val }));

const plan = [
  'procedure peak(nums):',
  '  low = 0',
  '  high = length of nums - 1',
  '  while low < high:',
  '    mid = (low + high) // 2',
  '    if nums[mid] < nums[mid + 1]:',
  '      low = mid + 1',
  '    else:',
  '      high = mid',
  '  return low'
];

export default {
  slug: 'find-peak-element',
  topic: 'binary-search',
  title: 'Find Peak Element',
  summary: 'A peak is a number that is larger than its neighbours. Outside the list everything counts as very small, and no two neighbours are equal. Find the position of a peak. (If there are several, any of them counts. This lesson returns the one its method finds.)',
  defaultInput: { nums: [1, 3, 7, 8, 6, 2, 5, 4] },
  extraInputs: [{ nums: [5] }, { nums: [1, 2] }, { nums: [4, 3, 2, 1] }, { nums: [1, 2, 3, 4, 5] }],
  makeInput() {
    const n = 6 + Math.floor(Math.random() * 3);
    const nums = [];
    while (nums.length < n) {
      const x = 1 + Math.floor(Math.random() * 20);
      if (x !== nums.at(-1)) nums.push(x);
    }
    return { nums };
  },
  expected({ nums }) {
    // Follow the rising side of the middle, written as a call on the part that is left.
    const climb = (from, part) => {
      if (part.length === 1) return from;
      const cut = Math.ceil(part.length / 2);
      return part[cut] > part[cut - 1] ? climb(from + cut, part.slice(cut)) : climb(from, part.slice(0, cut));
    };
    const at = climb(0, nums);
    return (nums[at - 1] ?? -Infinity) < nums[at] && nums[at] > (nums[at + 1] ?? -Infinity) ? at : 'no peak';
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 3000; ++t) {',
    '    int n = 1 + rand() % 12;',
    '    vector<int> a;',
    '    while ((int)a.size() < n) {',
    '      int x = rand() % 9 - 4;',
    '      if (a.empty() || a.back() != x) a.push_back(x);',
    '    }',
    '    int p = peak(a);',
    '    if (p < 0 || p >= n) return 1;',
    '    if (p > 0 && a[p - 1] >= a[p]) return 1;',
    '    if (p < n - 1 && a[p + 1] >= a[p]) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You walk in thick fog and want to reach a hilltop. You see only the next step. Is that enough?',
    uses: [
      { title: 'Finding a good setting', detail: 'Turn a knob a little: does it get better or worse? Follow the better side to a good point.' },
      { title: 'Signals', detail: 'Peaks in a measured curve mark heartbeats, sounds or busy hours.' }
    ]
  },
  story: {
    title: 'Go uphill',
    text: 'The list is not sorted, and still you can halve it. Look at the middle number and its right neighbour. If it goes up to the right, there must be a peak on the right: either the numbers go on rising to the end, and the last one is a peak, or they fall somewhere, and the number just before the fall is one. If it goes down, the same is true for the left side, with the middle number included.'
  },
  guessFirst: {
    question: 'The middle number is $4$ and its right neighbour is $9$. On which side is there surely a peak?',
    choices: ['On the left', 'On the right', 'On neither side for sure'],
    correctIndex: 1,
    explanation: 'The numbers rise to the right. They must fall at some point, at the latest after the last number.'
  },
  onlyOneNote: 'Looking at every number also works, and so does taking the largest number. Both read the whole list. Going uphill is the one idea that does not.',
  approaches: [
    {
      id: 'uphill',
      name: 'Go uphill',
      wasteful: null,
      idea: 'Compare the middle number with its right neighbour. Keep the half towards the larger one, until one position is left.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int peak(const vector<int>& nums) {',
        '    int low = 0;',
        '    int high = (int)nums.size() - 1;',
        '    while (low < high) {',
        '        int mid = low + (high - low) / 2;',
        '        if (nums[mid] < nums[mid + 1]) {',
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
          question: 'From one place it goes up to the right. What do you know about the right side?',
          answer: 'There is a peak somewhere on it.',
          choices: [
            { text: 'It holds a peak', why: 'The rise must end, at the latest at the end of the list.', right: true },
            { text: 'It holds the largest number of the list', why: 'The largest can also be on the left.' },
            { text: 'It is sorted', why: 'It may go up and down many times.' }
          ],
          code: ['uphill to the right: a peak is on the right; downhill: a peak is here or on the left'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Look at the slope in the middle and keep the uphill half.',
          choices: [
            { text: 'Keep the half that surely holds a peak', why: 'Until one position is left.', right: true },
            { text: 'Go one step uphill', why: 'That finds a peak too, but can take $n$ steps.' },
            { text: 'Search for the largest number', why: 'Any peak will do, and the largest costs $n$ steps.' }
          ],
          code: ['while more than one position is left:', '  look at the slope in the middle and keep the uphill half'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What do you compare?',
          answer: 'The middle number with its right neighbour.',
          choices: [
            { text: '`nums[mid]` with `nums[mid + 1]`', why: 'These two show whether it goes up or down here.', right: true },
            { text: '`nums[low]` with `nums[high]`', why: 'The ends do not tell what happens in between.' },
            { text: '`nums[mid]` with the largest number so far', why: 'Other parts of the list have no say.' }
          ],
          code: ['while more than one position is left:', '  the right neighbour of the middle is larger: keep the right half', '  otherwise: keep the left half'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What is always true about the part from `low` to `high`?',
          answer: 'It holds a peak of the whole list.',
          choices: [
            { text: 'A peak lies in it', why: 'Outside its ends the numbers are smaller than at its ends.', right: true },
            { text: 'It is sorted', why: 'Nothing guarantees that.' },
            { text: 'It holds the largest number', why: 'That may have been dropped long ago.' }
          ],
          code: [...plan.slice(0, 5), '    uphill: low = mid + 1, downhill: high = mid', '  return low'],
          added: [1, 2, 3, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'It goes down from the middle to its right neighbour. Why is the middle kept?',
          answer: 'It may be the peak itself.',
          choices: [
            { text: '`high = mid`, because `mid` may be a peak', why: 'It is larger than its right neighbour already.', right: true },
            { text: '`high = mid - 1`, because `mid` has been seen', why: 'You could drop the only peak of the left side.' },
            { text: '`low = mid`, because it falls to the right', why: 'The peak lies here or on the left.' }
          ],
          code: plan,
          added: [7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The numbers rise all the way, like $1, 2, 3$. What is returned?',
          answer: 'The last position.',
          choices: [
            { text: 'The position of the last number', why: 'Outside the list everything counts as very small, so the last number is a peak.', right: true },
            { text: '$-1$, since nothing falls', why: 'The end of the list counts as a fall.' },
            { text: 'The middle position', why: 'Its right neighbour is larger.' }
          ],
          code: plan,
          added: [3, 9]
        }
      ],
      generateSteps({ nums }) {
        const steps = [];
        let low = 0;
        let high = nums.length - 1;
        let asks = 0;
        const push = (mid, o) => steps.push({
          items: tiles(nums),
          range: [low, high],
          pointers: low === high ? { 'low, high': low } : { low, high },
          ...(mid < 0 ? {} : { active: [mid, mid + 1], special: { [mid]: 'mid' } }),
          vars: { low, high },
          ...o
        });
        push(-1, { say: 'A peak is somewhere in this list. Outside, everything counts as very small.', pseudoLine: [1, 2], cppLine: [4, 5] });
        while (low < high) {
          const mid = Math.floor((low + high) / 2);
          const [v, w] = [nums[mid], nums[mid + 1]];
          const up = v < w;
          const o = { say: `The middle number is ${v}, and its right neighbour is ${w}.`, pseudoLine: 4, cppLine: 7 };
          if (asks < 3) {
            asks++;
            o.ask = ask(`The middle holds ${v} and the next number is ${w}. Which part surely holds a peak?`,
              [`What stands behind the ${v}`, up ? 'It goes up here, and the rise must end somewhere.' : 'It goes down here, so the right side may just keep falling.', up],
              [`The ${v} and what stands before it`, up ? `${v} is smaller than its neighbour, so it is no peak, and the left side may just keep falling.` : 'Seen from the right, it goes up here, and that rise must end.', !up],
              ['Neither can be sure', 'The slope tells you one side that is sure.']);
          }
          push(mid, o);
          if (up) low = mid + 1;
          else high = mid;
          push(-1, { say: up ? 'Uphill to the right. Keep the right half.' : `Downhill. Keep the left half, with the ${v}.`, pseudoLine: up ? [5, 6] : [7, 8], cppLine: up ? [8, 9] : [10, 11] });
        }
        push(-1, { say: `One position is left: ${low}, with the number ${nums[low]}. It is a peak.`, pseudoLine: 9, cppLine: 14, found: [low], result: low });
        return steps;
      }
    }
  ],
  slips: [
    'Setting `high = mid - 1` and losing the peak.',
    'Returning the number instead of its position.',
    'Thinking that halving needs a sorted list. It needs only a half that is certain.'
  ],
  quiz: [
    {
      q: 'The list is `2 9 4 6 3`. Which positions hold peaks?',
      choices: [
        { text: '$1$ and $3$', why: '$9$ is larger than $2$ and $4$, and $6$ is larger than $4$ and $3$.', right: true },
        { text: 'Only $1$', why: '$6$ at position $3$ also stands above its neighbours.' },
        { text: '$0$ and $4$', why: 'Both ends are smaller than their neighbours.' }
      ]
    },
    {
      q: 'Two neighbours may now be equal. What goes wrong?',
      choices: [
        { text: 'On level ground you cannot tell on which side a peak lies', why: 'In `1 1 1 2 1` the middle and its neighbours on the left say nothing about where it rises.', right: true },
        { text: 'Nothing goes wrong', why: 'The proof needs a real rise or a real fall.' },
        { text: 'There can be no peak at all in any such list', why: '`1 1 2` still has one.' }
      ]
    },
    {
      q: 'Can the method miss the largest number?',
      choices: [
        { text: 'It can, and that is allowed', why: 'Any peak is a right answer.', right: true },
        { text: 'It cannot, a peak is always the largest', why: 'A small hill has a peak too.' },
        { text: 'It can, and then the answer is wrong', why: 'The task asks for a peak, not for the largest number.' }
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
    practice: 'https://takeuforward.org/practice/dsa/find-peak-element',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/find-a-peak-element-in-an-array'
  }
};
