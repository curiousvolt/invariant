import { L, box, dot, travel, label, bars } from '../../js/art.js';

export default {
  slug: 'largest-element',
  topic: 'arrays',
  title: 'Largest Element',
  summary: 'Find the maximum value in an array by tracking a running champion in a single left-to-right pass.',
  defaultNumbers: [12, 34, 9, 41, 18, 27],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 3);
    const allNeg = Math.random() < 0.25;
    return Array.from({ length: n }, () =>
      allNeg ? -(1 + Math.floor(Math.random() * 30)) : Math.floor(Math.random() * 55) - 10
    );
  },
  expected(input) {
    return Math.max(...input);
  },
  art: {
    // Shows: bars of different heights with one tallest sage bar crowned by a horizontal ceiling line
    why:
      bars([24, 52, 18, 68, 34, 44], ['', '', '', 'sage', '', ''], { x0: 26, baseY: 102, w: 20, gap: 8 }) +
      L('M18 34H202', 'stroke-dasharray="4 3"') +
      dot(120, 34, 'sage') +
      label(110, 22, 'running max'),
    // Shows: a 1/k shrinking step curve illustrating that new records become rarer as you scan further
    story:
      L('M24 28L56 54L88 68L120 77L152 83L184 87') +
      dot(24, 28, 'clay') +
      dot(56, 54, 'sage') +
      dot(120, 77, 'blue') +
      dot(184, 87, 'blue') +
      L('M20 96H198') +
      label(110, 114, '1/k chance of a new record'),
    // Shows: 1,000 incoming items passing a single champion slot with a ? counter for updates
    guess:
      box(20, 46, 110, 34, 'sand') +
      L('M136 63H156') +
      L('M150 58L156 63L150 68') +
      box(160, 44, 42, 38, 'sage') +
      travel('M28 63H124', 'blue', '3.0s') +
      label(75, 67, '1,000 items') +
      label(181, 67, '?') +
      label(181, 100, 'updates')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  vector<vector<int>> fixed = {{7}, {-12, -3, -25, -9}, {4, 4, 4}, {1, 2, 3, 4, 5}, {9, 2, 7, 1}};',
    '  for (auto& a : fixed) {',
    '    int want = *max_element(a.begin(), a.end());',
    '    if (largestElement(a) != want) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    int n = 1 + rand() % 35;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = rand() % 100 - 50;',
    '    int want = *max_element(a.begin(), a.end());',
    '    if (largestElement(a) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A single pass that keeps one running champion is the building block for scaling charts, clamping signals, and tracking peaks.',
    uses: [
      {
        title: 'Normalizing and scaling data',
        detail: 'Before plotting a bar chart or normalizing audio volume, you need the maximum value to set the ceiling.'
      },
      {
        title: 'Streaming peak meters',
        detail: 'Sensors and servers track the highest temperature or latency seen so far using just one variable, without saving old readings.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'If numbers arrive in random order, the $k$-th item has only a $1/k$ chance of beating all $k - 1$ items before it. That means the expected number of times your running maximum actually changes is the harmonic sum $1 + \\frac{1}{2} + \\frac{1}{3} + \\dots + \\frac{1}{n} \\approx \\ln n + 0.577$ — growing extraordinarily slowly even for huge arrays.'
  },
  guessFirst: {
    question: 'Suppose you scan $1{,}000$ shuffled distinct numbers from left to right, updating your champion only when a new number beats it. Roughly how many times does the champion change?',
    choices: [
      'About $7$ times',
      'About $250$ times',
      'About $500$ times'
    ],
    correctIndex: 0,
    explanation: 'The expected number of record-breakers in a random permutation of $1{,}000$ items is $H_{1000} \\approx \\ln(1000) + 0.577 \\approx 7.5$. Most items lose to an earlier champion immediately.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'sort',
      name: 'Sort first',
      wasteful: null,
      idea: 'Sort the whole array in ascending order, then read the last element at index $n - 1$.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'sort nums in ascending order',
        'return nums[n - 1]'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int largestElement(vector<int> nums) {',
        '    sort(nums.begin(), nums.end());',
        '    return nums.back();',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How does sorting make the largest element easy to grab?',
          answer: 'Put all numbers in order from smallest to largest, then pick the biggest one.',
          code: [
            'order the numbers from smallest to largest, then pick the biggest'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (the sort step)',
          question: 'Which step does all the repeated comparisons and moves?',
          answer: 'Sorting repeatedly compares and rearranges elements until `nums` is in ascending order.',
          code: [
            'sort nums in ascending order',
            'pick the biggest value'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens after sorting',
          question: 'Once the array is sorted from smallest to largest, where does the largest value sit?',
          answer: 'Every smaller number is to its left, so the largest value always sits at the very end.',
          code: [
            'sort nums in ascending order',
            'pick the last item of nums'
          ],
          added: [1]
        },
        {
          label: '4. What must be remembered (length)',
          question: 'What do we need to know to point at the last slot of `nums`?',
          answer: 'We need the array length $n$ so we can compute the last position directly.',
          code: [
            'sort nums in ascending order',
            'pick the item at the last index using n'
          ],
          added: [1]
        },
        {
          label: '5. The decision (value vs. index)',
          question: 'Should we return the position of the largest item, or the item itself?',
          answer: 'Return the value stored at that slot, not its index.',
          code: [
            'sort nums in ascending order',
            'return the value at the last index of nums'
          ],
          added: [1]
        },
        {
          label: '6. The edges (off by one & single item)',
          question: 'Why is the last index $n - 1$ instead of $n$, and does it work when $n = 1$?',
          answer: 'Arrays start at index $0$, so the last slot is $n - 1$. When $n = 1$, `nums[0]` is returned safely.',
          code: [
            'sort nums in ascending order',
            'return nums[n - 1]'
          ],
          added: [1]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        steps.push({
          items: snap(),
          say: `Start with ${n} numbers. Sorting will place every value in order so the maximum lands at the end.`,
          vars: { n },
          pseudoLine: 0,
          cppLine: 5,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n - 1; i++) {
          let minIdx = i;
          for (let j = i + 1; j < n; j++) {
            if (arr[j].val < arr[minIdx].val) minIdx = j;
          }
          if (minIdx !== i) {
            const tmp = arr[i];
            arr[i] = arr[minIdx];
            arr[minIdx] = tmp;
            steps.push({
              items: snap(),
              say: `Sorting step: move ${arr[i].val} into position ${i}.`,
              vars: { n },
              pseudoLine: 0,
              cppLine: 5,
              active: [],
              compare: [],
              swapping: [i, minIdx],
              sorted: Array.from({ length: i + 1 }, (_, k) => k),
              special: {}
            });
          }
        }

        const allSorted = Array.from({ length: n }, (_, k) => k);
        steps.push({
          items: snap(),
          say: `Array is sorted. Return the last element nums[${n - 1}] = ${arr[n - 1].val}.`,
          vars: { n, max: arr[n - 1].val },
          pseudoLine: 1,
          cppLine: 6,
          active: [],
          compare: [],
          swapping: [],
          sorted: allSorted,
          found: [n - 1],
          special: { [n - 1]: 'max' },
          result: arr[n - 1].val
        });

        return steps;
      }
    },
    {
      id: 'scan',
      name: 'Running max',
      wasteful: 'Sorting arranges all $n$ elements in $O(n \\log n)$ time, even though we only care about the single largest value.',
      idea: 'Assume nums[0] is the largest so far, then scan left to right updating best whenever a larger value appears.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'best = nums[0]',
        'for i from 1 to n - 1:',
        '  if nums[i] > best:',
        '    best = nums[i]',
        'return best'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int largestElement(const vector<int>& nums) {',
        '    int best = nums[0];',
        '    for (int i = 1; i < static_cast<int>(nums.size()); ++i) {',
        '        if (nums[i] > best) {',
        '            best = nums[i];',
        '        }',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can we find the largest number without rearranging the array?',
          answer: 'Remember the biggest number seen so far and update it whenever you see a bigger one.',
          code: [
            'keep track of the biggest value seen so far while scanning left to right'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats as we move through the array?',
          answer: 'Visit each remaining index $i$ from left to right.',
          code: [
            'for each remaining index i:',
            '  look at nums[i]'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What do we do with `nums[i]` on each step?',
          answer: 'Compare `nums[i]` against our current champion `best` and update `best` if it wins.',
          code: [
            'for each remaining index i:',
            '  update best if nums[i] is larger'
          ],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What should `best` start as so all-negative arrays still work?',
          answer: 'Start `best = nums[0]` rather than `0`, so even an all-negative array returns its true maximum.',
          code: [
            'best = nums[0]',
            'for each remaining index i:',
            '  update best if nums[i] is larger'
          ],
          added: [0]
        },
        {
          label: '5. The decision (condition)',
          question: 'When do we replace `best`?',
          answer: 'Whenever `nums[i] > best`, set `best = nums[i]`.',
          code: [
            'best = nums[0]',
            'for each remaining index i:',
            '  if nums[i] > best:',
            '    best = nums[i]'
          ],
          added: [2, 3]
        },
        {
          label: '6. The edges (bounds & return)',
          question: 'Where does $i$ start and stop, and what if the array has only one item?',
          answer: 'Since index $0$ is already in `best`, start $i$ at $1$ and stop at $n - 1$. If $n = 1$, the loop skips cleanly and returns `nums[0]`.',
          code: [
            'best = nums[0]',
            'for i from 1 to n - 1:',
            '  if nums[i] > best:',
            '    best = nums[i]',
            'return best'
          ],
          added: [1, 4]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        let bestIdx = 0;
        let best = arr[0].val;

        steps.push({
          items: snap(),
          say: `Start by assuming nums[0] (${best}) is the largest.`,
          vars: { n, best },
          pseudoLine: 0,
          cppLine: 4,
          active: [0],
          compare: [],
          swapping: [],
          sorted: [],
          special: { 0: 'best' }
        });

        for (let i = 1; i < n; i++) {
          const beats = arr[i].val > best;
          steps.push({
            items: snap(),
            say: beats
              ? `Compare nums[${i}] (${arr[i].val}) > best (${best}). New champion!`
              : `Compare nums[${i}] (${arr[i].val}) <= best (${best}). Keep ${best}.`,
            vars: { n, i, best },
            pseudoLine: 2,
            cppLine: 6,
            active: [i],
            compare: [i, bestIdx],
            swapping: [],
            sorted: [],
            special: { [bestIdx]: 'best' },
            pointers: { i }
          });

          if (beats) {
            best = arr[i].val;
            bestIdx = i;
            steps.push({
              items: snap(),
              say: `Update best = ${best} at index ${bestIdx}.`,
              vars: { n, i, best },
              pseudoLine: 3,
              cppLine: 7,
              active: [bestIdx],
              compare: [],
              swapping: [],
              sorted: [],
              special: { [bestIdx]: 'best' },
              pointers: { i }
            });
          }
        }

        steps.push({
          items: snap(),
          say: `Scan complete. The largest element is ${best}.`,
          vars: { n, best },
          pseudoLine: 4,
          cppLine: 10,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          found: [bestIdx],
          special: { [bestIdx]: 'best' },
          result: best
        });

        return steps;
      }
    }
  ],
  slips: [
    'Initializing `best = 0` instead of `nums[0]`. If every number in the array is negative, `0` is never beaten and you return the wrong answer.',
    'Sorting the whole array just to grab the last element, which costs $O(n \\log n)$ time instead of $O(n)$.'
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each of the $n - 1$ remaining elements is compared once against `best`.',
    space: '$O(1)$',
    spaceExplain: 'Only `best` and the loop index `i` are stored.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/largest-element',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/find-the-largest-element-in-an-array'
  }
};
