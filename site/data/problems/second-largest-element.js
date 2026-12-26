import { L, box, dot, travel, label, bars } from '../../js/art.js';

// A choice whose correctness depends on the data: one reason when right, one when wrong.
const pick = (text, right, yes, no) => ({ text, why: right ? yes : no, right });

// Adds a "what happens next?" step before the first few decisions of a run.
const asker = (steps, base, max = 3) => {
  let used = 0;
  return (q, choices, say, extra = {}) => {
    if (used >= max) return;
    used += 1;
    steps.push({ ...base(), say, ask: { q, choices }, pseudoLine: -1, cppLine: -1, compare: [], swapping: [], special: {}, ...extra });
  };
};

export default {
  slug: 'second-largest-element',
  topic: 'arrays',
  title: 'Second Largest Element',
  summary: 'Find the second largest different value in a list, or return $-1$ if there are not two different values.',
  defaultNumbers: [12, 35, 1, 10, 34, 35],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 3);
    if (Math.random() < 0.15) {
      const v = 2 + Math.floor(Math.random() * 30);
      return Array.from({ length: n }, () => v);
    }
    const nums = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 45));
    if (Math.random() < 0.45) {
      const mx = Math.max(...nums);
      nums[Math.floor(Math.random() * n)] = mx;
    }
    return nums;
  },
  expected(input) {
    let first = -Infinity;
    let second = -Infinity;
    for (const x of input) {
      if (x > first) {
        second = first;
        first = x;
      } else if (x > second && x < first) {
        second = x;
      }
    }
    return second === -Infinity ? -1 : second;
  },
  art: {
    // Shows: bars with the tallest bar in sage, the runner-up in clay, and a demotion arrow between them
    why:
      bars([24, 66, 14, 28, 54, 66], ['', 'sage', '', '', 'clay', 'sage'], { x0: 26, baseY: 102, w: 20, gap: 8 }) +
      L('M64 26Q100 10 148 38', 'stroke-dasharray="3 3"') +
      dot(148, 38, 'clay') +
      label(110, 118, '2nd distinct height'),
    // Shows: two podium steps (1st and 2nd) where a new champion pushes the old 1st down to 2nd
    story:
      box(32, 46, 56, 46, 'clay') +
      box(112, 26, 56, 66, 'sage') +
      L('M140 20Q100 6 60 40') +
      L('M66 39L60 40L62 34') +
      travel('M140 20Q100 6 60 40', 'clay', '3.0s') +
      label(140, 62, '1st') +
      label(60, 72, '2nd') +
      label(110, 114, 'demote old 1st'),
    // Shows: a small knockout bracket leading to 1st and a side pool of players who lost to 1st
    guess:
      L('M28 24H56V44H28M56 34H88') +
      L('M28 64H56V84H28M56 74H88') +
      L('M88 34V74M88 54H126') +
      dot(126, 54, 'sage') +
      box(144, 34, 56, 40, 'sand') +
      label(172, 58, '?') +
      label(110, 112, '1,024 players -> 1st & 2nd')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <climits>',
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    int f = INT_MIN, s = INT_MIN;',
    '    for (int x : a) {',
    '      if (x > f) { s = f; f = x; }',
    '      else if (x > s && x < f) { s = x; }',
    '    }',
    '    return s == INT_MIN ? -1 : s;',
    '  };',
    '  vector<vector<int>> fixed = {{5}, {4, 4, 4}, {12, 35, 1, 10, 34, 35}, {1, 2}, {2, 1}, {10, 10, 5}};',
    '  for (auto& a : fixed) {',
    '    if (secondLargestElement(a) != ref(a)) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    int n = 1 + rand() % 35;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = rand() % 40;',
    '    if (secondLargestElement(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Keeping a champion and a runner-up teaches you to handle ties and to pass a value down before you overwrite it.',
    uses: [
      {
        title: 'Scoreboards',
        detail: 'You may want the best score and the next best score, where a tie for first counts once.'
      },
      {
        title: 'Top few in a stream',
        detail: 'Two variables updated as data arrives are the smallest case of keeping the best $k$ values, for any small number $k$.'
      }
    ]
  },
  story: {
    title: 'Who is really second best?',
    text: 'In a knockout, the true second best player can only have lost to the champion. So you only need to replay the few players the champion beat. With $n$ players, $n + \\lceil \\log_2 n \\rceil - 2$ matches are enough, and in the worst case needed, to find both. Here $\\lceil \\log_2 n \\rceil$ is the number of rounds: how often you halve $n$, rounding up, to reach $1$.'
  },
  guessFirst: {
    question: '$1{,}024$ players of different strengths play knockout matches, and the stronger one always wins. In the worst case, what is the fewest matches that finds both the best and the second best?',
    choices: [
      '$1{,}032$ matches',
      '$1{,}535$ matches',
      '$2{,}045$ matches'
    ],
    correctIndex: 0,
    explanation: 'Finding the champion takes $1{,}023$ matches. The champion played $10$ of them, and the second best must be one of those $10$ losers. Finding the best of $10$ takes $9$ more: $1{,}032$ in total.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'sort',
      name: 'Sort & scan back',
      breakIt: false,
      wasteful: null,
      idea: 'Put the list in order, then walk left from the end until you meet a value smaller than the biggest one.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'sort nums in ascending order',
        'largest = nums[n - 1]',
        'for i from n - 2 down to 0:',
        '  if nums[i] < largest:',
        '    return nums[i]',
        'return -1'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int secondLargestElement(vector<int> nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    sort(nums.begin(), nums.end());',
        '    int largest = nums[n - 1];',
        '    for (int i = n - 2; i >= 0; --i) {',
        '        if (nums[i] < largest) {',
        '            return nums[i];',
        '        }',
        '    }',
        '    return -1;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'The sorted list is $[3, 8, 12, 12]$. Is the second-to-last item the second largest value?',
          answer: 'No. It is another $12$. You have to skip past all copies of the biggest value.',
          choices: [
            { text: 'No, it can be a copy of the biggest', why: 'Copies of the top value sit together at the end, so they must be skipped.', right: true },
            { text: 'Yes, it always is', why: 'Here the second-to-last item is $12$, the same as the biggest.' },
            { text: 'No, the second item from the front is', why: 'The front holds the smallest values.' }
          ],
          code: [
            'sort ascending, then walk backward to find the first value smaller than the last'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (backward loop)',
          question: 'The list is sorted. Which way do you walk to find the runner-up?',
          answer: 'From right to left, so the first smaller value you meet is the closest one below the top.',
          choices: [
            { text: 'Leftwards, starting just before the end', why: 'The first smaller value met this way is the biggest of the smaller ones.', right: true },
            { text: 'Both ways from the middle', why: 'The values you want are near the top end, not the middle.' },
            { text: 'Rightwards, starting at the front', why: 'The first smaller value from the front is the smallest, not the runner-up.' }
          ],
          code: [
            'sort nums in ascending order',
            'for each earlier index i from right to left:',
            '  check nums[i]'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The sorted list is $[3, 8, 12, 12]$ and you are on the first $12$ from the right side of your walk. What do you check?',
          answer: 'Whether this value is smaller than the biggest one.',
          choices: [
            { text: 'Whether it is smaller than $12$', why: 'A smaller value means you have passed all the copies of the top.', right: true },
            { text: 'Whether its position is even', why: 'Positions say nothing about which value is second.' },
            { text: 'Whether it is bigger than its left neighbour', why: 'In a sorted list it is never smaller than its left neighbour, so this tells you nothing.' }
          ],
          code: [
            'sort nums in ascending order',
            'for each earlier index i from right to left:',
            '  check if nums[i] is smaller than the largest value'
          ],
          added: [2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Before walking left, what should you write down?',
          answer: 'The biggest value, `largest = nums[n - 1]`, where $n$ is the length.',
          choices: [
            { text: 'The biggest value, taken from the end', why: 'Every item on the walk is compared with it.', right: true },
            { text: 'The smallest value, from the front', why: 'The smallest value plays no part in finding second place.' },
            { text: 'All the values you will pass', why: 'You only need to know the value you are trying to get below.' }
          ],
          code: [
            'sort nums in ascending order',
            'largest = nums[n - 1]',
            'for each earlier index i from right to left:',
            '  check if nums[i] is smaller than largest'
          ],
          added: [1, 3]
        },
        {
          label: '5. The decision (condition)',
          question: 'Walking left you meet the first value smaller than `largest`. What now?',
          answer: 'Return it straight away. Anything further left is no bigger.',
          choices: [
            { text: 'Return this value at once', why: 'It is the biggest value below the top.', right: true },
            { text: 'Keep walking in case a bigger one hides further left', why: 'The list is sorted, so nothing further left is bigger.' },
            { text: 'Return `largest` minus this value', why: 'The task asks for the value, not the gap.' }
          ],
          code: [
            'sort nums in ascending order',
            'largest = nums[n - 1]',
            'for each earlier index i from right to left:',
            '  if nums[i] < largest:',
            '    return nums[i]'
          ],
          added: [3, 4]
        },
        {
          label: '6. The edges (bounds & all equal)',
          question: 'The list is $[7, 7, 7]$. The walk reaches the front. What should the answer be?',
          answer: '$-1$, meaning there is no second value. The walk runs from position $n - 2$ down to $0$.',
          choices: [
            { text: '$-1$, as there is no second value', why: 'Every item equals the top, so there is no runner-up.', right: true },
            { text: '$7$, the second copy', why: 'The same value twice is not a second distinct value.' },
            { text: '$0$, the last position checked', why: 'A position is not a value from the answer.' }
          ],
          code: [
            'sort nums in ascending order',
            'largest = nums[n - 1]',
            'for i from n - 2 down to 0:',
            '  if nums[i] < largest:',
            '    return nums[i]',
            'return -1'
          ],
          added: [2, 5]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const look = asker(steps, () => ({ items: snap(), active: [], sorted: [] }));

        steps.push({
          items: snap(),
          say: `Start with ${n} numbers. First put them in order, smallest to biggest.`,
          vars: { n },
          pseudoLine: 0,
          cppLine: 6,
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
              say: `Sorting: ${arr[i].val} moves to position ${i}.`,
              vars: { n },
              pseudoLine: 0,
              cppLine: 6,
              active: [],
              compare: [],
              swapping: [i, minIdx],
              sorted: Array.from({ length: i + 1 }, (_, k) => k),
              special: {}
            });
          }
        }

        const allSorted = Array.from({ length: n }, (_, k) => k);
        const largest = arr[n - 1].val;
        steps.push({
          items: snap(),
          say: `In order. The biggest is ${largest}, at the end. Now walk left to find a smaller value.`,
          vars: { n, largest },
          pseudoLine: 1,
          cppLine: 7,
          active: [n - 1],
          compare: [],
          swapping: [],
          sorted: allSorted,
          special: { [n - 1]: '1st' }
        });

        for (let i = n - 2; i >= 0; i--) {
          const smaller = arr[i].val < largest;
          const dead = !smaller && i === 0;
          look(
            `The biggest value is ${largest}. Walking left you reach ${arr[i].val}. What now?`,
            [
              pick(`Return ${arr[i].val}`, smaller, `It is the first value below ${largest}.`, `${arr[i].val} is a copy of the biggest, not a second value.`),
              pick('Look further left', !smaller && !dead, 'A copy of the biggest is skipped.', smaller ? 'You have already found a smaller value.' : 'There is nothing further left.'),
              pick('Return -1', dead, 'The whole list holds one value only.', smaller ? 'You have just found a second value.' : 'There are still items to the left.')
            ],
            `Check position ${i}.`,
            { vars: { n, largest, i }, active: [i], sorted: allSorted, special: { [n - 1]: '1st' }, pointers: { i } }
          );
          steps.push({
            items: snap(),
            say: smaller
              ? `${arr[i].val} is smaller than ${largest}, so it is the second largest.`
              : `${arr[i].val} is another copy of ${largest}. Skip it.`,
            vars: { n, largest, i },
            pseudoLine: 3,
            cppLine: 9,
            active: [i],
            compare: [i, n - 1],
            swapping: [],
            sorted: allSorted,
            special: { [n - 1]: '1st' },
            pointers: { i }
          });

          if (smaller) {
            steps.push({
              items: snap(),
              say: `Return ${arr[i].val}.`,
              vars: { n, largest, second: arr[i].val },
              pseudoLine: 4,
              cppLine: 10,
              active: [],
              compare: [],
              swapping: [],
              sorted: allSorted,
              found: [i],
              special: { [n - 1]: '1st', [i]: '2nd' },
              result: arr[i].val
            });
            return steps;
          }
        }

        steps.push({
          items: snap(),
          say: 'Every value is the same. Return -1.',
          vars: { n, largest },
          pseudoLine: 5,
          cppLine: 13,
          active: [],
          compare: [],
          swapping: [],
          sorted: allSorted,
          special: { [n - 1]: '1st' },
          result: -1
        });
        return steps;
      }
    },
    {
      id: 'two-pass',
      name: 'Two passes',
      wasteful: 'Sorting orders every number, about $n \\log n$ steps for $n$ numbers, when only the top two values matter.',
      idea: 'Read the list once to find the biggest value, then read it again to find the biggest value below it.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'first = -infinity',
        'for each x in nums: first = max(first, x)',
        'second = -infinity',
        'for each x in nums:',
        '  if x > second and x < first:',
        '    second = x',
        'return -1 if second == -infinity else second'
      ],
      cpp: [
        '#include <vector>',
        '#include <climits>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int secondLargestElement(const vector<int>& nums) {',
        '    int first = INT_MIN;',
        '    for (int x : nums) first = max(first, x);',
        '    int second = INT_MIN;',
        '    for (int x : nums) {',
        '        if (x > second && x < first) {',
        '            second = x;',
        '        }',
        '    }',
        '    return second == INT_MIN ? -1 : second;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You may not rearrange the list, but you may read it twice. What is each reading for?',
          answer: 'First find the biggest. Then find the biggest value that is smaller than it.',
          choices: [
            { text: 'Find the biggest, then the best below it', why: 'Once you know the top, the second reading can ignore every copy of it.', right: true },
            { text: 'Find the biggest, then the smallest', why: 'The smallest value is usually not second place.' },
            { text: 'Read forwards, then check it backwards', why: 'Reading the same thing twice for the same answer adds nothing.' }
          ],
          code: [
            'pass 1: find the largest value',
            'pass 2: find the largest value strictly less than that'
          ],
          added: [0, 1]
        },
        {
          label: '2. What repeats (two loops)',
          question: 'How many loops does this need, and over what?',
          answer: 'Two loops over `nums`: one for `first`, one for `second`.',
          choices: [
            { text: 'Two loops, one after the other', why: 'The second needs the finished result of the first.', right: true },
            { text: 'A new loop for each number', why: 'The work would grow with the square of the length.' },
            { text: 'One loop inside another', why: 'That compares every pair, which is not needed.' }
          ],
          code: [
            'for each x in nums: update first',
            'for each x in nums:',
            '  update second if x qualifies'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'In the second reading `first` is $35$ and `second` is $12$. You see $34$. What does the turn decide?',
          answer: 'Whether $34$ is below `first` and above `second`.',
          choices: [
            { text: 'Whether $34$ sits between $12$ and $35$', why: 'Only such a value improves second place.', right: true },
            { text: 'Whether $34$ is bigger than $35$', why: 'The first reading already proved nothing beats $35$.' },
            { text: 'Whether $34$ equals $12$', why: 'An equal value would change nothing.' }
          ],
          code: [
            'for each x in nums: first = max(first, x)',
            'for each x in nums:',
            '  check if x is between second and first'
          ],
          added: [0, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'The list may hold negative numbers, or only one distinct value. What should `first` and `second` start as?',
          answer: 'Both at $-\\infty$, meaning a value lower than any real number. In C++ this is `INT_MIN`.',
          choices: [
            { text: 'Both lower than any number', why: 'Every real value beats it, and an untouched `second` shows there is none.', right: true },
            { text: 'Both at the first item', why: 'If the first item is the biggest, `second` could never be replaced.' },
            { text: 'Both at $0$', why: 'A list of negative numbers would never beat $0$.' }
          ],
          code: [
            'first = -infinity',
            'for each x in nums: first = max(first, x)',
            'second = -infinity',
            'for each x in nums:',
            '  check if x is between second and first'
          ],
          added: [0, 2]
        },
        {
          label: '5. The decision (condition)',
          question: '`first` is $35$. Which test stops a second $35$ from being counted as second place?',
          answer: 'Update only when `x > second` and `x < first`.',
          choices: [
            { text: '`x > second` and also `x < first`', why: 'A copy of the top fails the second part.', right: true },
            { text: '`x < first` on its own', why: 'Any small value would replace a better second.' },
            { text: '`x > second` on its own', why: 'Another $35$ passes this test and takes second place.' }
          ],
          code: [
            'first = -infinity',
            'for each x in nums: first = max(first, x)',
            'second = -infinity',
            'for each x in nums:',
            '  if x > second and x < first:',
            '    second = x'
          ],
          added: [4, 5]
        },
        {
          label: '6. The edges (no second distinct value)',
          question: 'Every number in the list is $7$. What is left in `second`, and what do you return?',
          answer: 'It is still $-\\infty$, so return $-1$.',
          choices: [
            { text: '`second` is untouched, so return $-1$', why: 'An untouched marker means no second value was found.', right: true },
            { text: '`second` holds $7$, so return $7$', why: '$7$ is not below `first`, so it is never stored.' },
            { text: '`second` is untouched, so return `INT_MIN`', why: '`INT_MIN` is a marker inside the code. The task asks for $-1$.' }
          ],
          code: [
            'first = -infinity',
            'for each x in nums: first = max(first, x)',
            'second = -infinity',
            'for each x in nums:',
            '  if x > second and x < first:',
            '    second = x',
            'return -1 if second == -infinity else second'
          ],
          added: [6]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const look = asker(steps, () => ({ items: snap(), active: [], sorted: [] }));

        let first = -Infinity;
        let firstIdx = -1;
        for (let i = 0; i < n; i++) {
          if (arr[i].val > first) {
            first = arr[i].val;
            firstIdx = i;
          }
          steps.push({
            items: snap(),
            say: `First reading: after ${arr[i].val}, the biggest so far is ${first}.`,
            vars: { n, i, first },
            pseudoLine: 1,
            cppLine: 7,
            active: [i],
            compare: [i],
            swapping: [],
            sorted: [],
            special: firstIdx >= 0 ? { [firstIdx]: '1st' } : {},
            pointers: { i }
          });
        }

        let second = -Infinity;
        let secondIdx = -1;
        steps.push({
          items: snap(),
          say: `The biggest is ${first}. The second reading looks for the biggest value below it.`,
          vars: { n, first, second: '-inf' },
          pseudoLine: 2,
          cppLine: 8,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: { [firstIdx]: '1st' }
        });

        for (let i = 0; i < n; i++) {
          const x = arr[i].val;
          const ok = x > second && x < first;
          const shown = second === -Infinity ? 'nothing yet' : second;
          look(
            `first is ${first}, second is ${shown}, and you read ${x}. What happens to second?`,
            [
              pick(`second becomes ${x}`, ok, `${x} is below ${first} and beats what second held.`, x === first ? `${x} is a copy of first.` : `${x} does not beat second.`),
              pick('second stays as it is', !ok, x === first ? 'A copy of the top value does not count.' : `${x} does not beat second.`, `${x} is below first and better than second.`),
              pick(`first becomes ${x}`, false, '', 'The first reading already fixed first as the biggest value.')
            ],
            `Second reading, position ${i}.`,
            { vars: { n, i, first, second: second === -Infinity ? '-inf' : second }, active: [i], special: { [firstIdx]: '1st' }, pointers: { i } }
          );
          steps.push({
            items: snap(),
            say: ok
              ? `${x} is below ${first} and beats what second held, so second is now ${x}.`
              : x === first ? `${x} is a copy of the biggest, so it does not count.` : `${x} does not beat second.`,
            vars: { n, i, first, second: second === -Infinity ? '-inf' : second },
            pseudoLine: 4,
            cppLine: 10,
            active: [i],
            compare: [i],
            swapping: [],
            sorted: [],
            special: {
              [firstIdx]: '1st',
              ...(secondIdx >= 0 && secondIdx !== firstIdx ? { [secondIdx]: '2nd' } : {})
            },
            pointers: { i }
          });
          if (ok) {
            second = x;
            secondIdx = i;
          }
        }

        const ans = second === -Infinity ? -1 : second;
        steps.push({
          items: snap(),
          say: ans === -1 ? 'No second distinct value found. Return -1.' : `Second largest is ${ans}.`,
          vars: { n, first, second: ans },
          pseudoLine: 6,
          cppLine: 14,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          found: secondIdx >= 0 ? [secondIdx] : [],
          special: {
            [firstIdx]: '1st',
            ...(secondIdx >= 0 ? { [secondIdx]: '2nd' } : {})
          },
          result: ans
        });

        return steps;
      }
    },
    {
      id: 'one-pass',
      name: 'One pass',
      wasteful: 'Two readings visit the list twice, and one reading can keep both places up to date.',
      idea: 'Keep `first` and `second`. A new biggest value pushes the old `first` down to `second`. A value in between takes `second`.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'first = -infinity, second = -infinity',
        'for each x in nums:',
        '  if x > first:',
        '    second = first',
        '    first = x',
        '  else if x > second and x < first:',
        '    second = x',
        'return -1 if second == -infinity else second'
      ],
      cpp: [
        '#include <vector>',
        '#include <climits>',
        'using namespace std;',
        '',
        'int secondLargestElement(const vector<int>& nums) {',
        '    int first = INT_MIN;',
        '    int second = INT_MIN;',
        '    for (int x : nums) {',
        '        if (x > first) {',
        '            second = first;',
        '            first = x;',
        '        } else if (x > second && x < first) {',
        '            second = x;',
        '        }',
        '    }',
        '    return second == INT_MIN ? -1 : second;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'A new player beats the current champion. What happens to the old champion?',
          answer: 'The old champion drops to second place.',
          choices: [
            { text: 'The old champion moves down to second', why: 'Nobody else seen so far was better except the new champion.', right: true },
            { text: 'The old second place stays second', why: 'The old champion is better than the old runner-up.' },
            { text: 'The old champion is forgotten', why: 'They beat everyone else, so they are now the runner-up.' }
          ],
          code: [
            'track first and second; demote first to second when a new champion arrives'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (single loop)',
          question: 'How many times do you walk through the list now?',
          answer: 'Once. Each value `x` updates both places as it goes by.',
          choices: [
            { text: 'Once, updating both places on the way', why: 'Each value is judged against both places in the same turn.', right: true },
            { text: 'Twice, once for each place', why: 'That is the two-reading method again.' },
            { text: 'Once for every value in the list', why: 'That compares every pair and grows with the square of the length.' }
          ],
          code: [
            'for each x in nums:',
            '  update first and second with x'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'In which ways can one new value $x$ change the two places?',
          answer: 'It beats `first`, or it lands between `second` and `first`, or it changes nothing.',
          choices: [
            { text: 'It takes first, takes second, or does nothing', why: 'Those three cases cover every value.', right: true },
            { text: 'It can only ever change `first`', why: 'A value in between must be able to take second place.' },
            { text: 'It always changes one of the two', why: 'A small value or a copy of the top changes nothing.' }
          ],
          code: [
            'for each x in nums:',
            '  if x beats first: demote first to second, then set first = x',
            '  otherwise if x beats second (without tying first): set second = x'
          ],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Before the loop, what should `first` and `second` hold?',
          answer: 'Both $-\\infty$, meaning lower than any real number.',
          choices: [
            { text: 'A value lower than any number', why: 'Real values can beat it, and an untouched `second` means no runner-up.', right: true },
            { text: 'The first two items as they stand', why: 'They may be in the wrong order or equal, and a list may have only one item.' },
            { text: 'The number $0$ in both places', why: 'Negative numbers could never get in.' }
          ],
          code: [
            'first = -infinity, second = -infinity',
            'for each x in nums:',
            '  if x beats first: demote first to second, then set first = x',
            '  otherwise if x beats second (without tying first): set second = x'
          ],
          added: [0]
        },
        {
          label: '5. The decision (conditions & update order)',
          question: '`first` is $12$ and you read $35$. In what order do you update?',
          answer: 'Copy `first` into `second`, then put $35$ in `first`.',
          choices: [
            { text: 'Save the old `first` in `second`, then set `first`', why: 'The old value is copied before it is overwritten.', right: true },
            { text: 'Set `first = x`, then `second = first`', why: '`first` is already $35$ by then, so $12$ is lost and both hold $35$.' },
            { text: 'Only set `first = x`', why: 'Then $12$ disappears instead of becoming the runner-up.' }
          ],
          code: [
            'first = -infinity, second = -infinity',
            'for each x in nums:',
            '  if x > first:',
            '    second = first',
            '    first = x',
            '  else if x > second and x < first:',
            '    second = x'
          ],
          added: [2, 3, 4, 5, 6]
        },
        {
          label: '6. The edges (fewer than two distinct values)',
          question: 'The list is empty, or has one item, or holds the same value many times. What should come back?',
          answer: '$-1$. In all three cases `second` was never set.',
          choices: [
            { text: '$-1$ in all of these cases', why: 'None of them has two different values.', right: true },
            { text: '$0$ for all of these', why: '$0$ could be mistaken for a real value in the list.' },
            { text: 'The only value there is', why: 'That value is first place, not second.' }
          ],
          code: [
            'first = -infinity, second = -infinity',
            'for each x in nums:',
            '  if x > first:',
            '    second = first',
            '    first = x',
            '  else if x > second and x < first:',
            '    second = x',
            'return -1 if second == -infinity else second'
          ],
          added: [7]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const look = asker(steps, () => ({ items: snap(), active: [], sorted: [] }));

        let first = -Infinity;
        let second = -Infinity;
        let firstIdx = -1;
        let secondIdx = -1;

        steps.push({
          items: snap(),
          say: 'Start first and second lower than any number.',
          vars: { n, first: '-inf', second: '-inf' },
          pseudoLine: 0,
          cppLine: [5, 6],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n; i++) {
          const x = arr[i].val;
          const tags = () => {
            const sp = {};
            if (firstIdx >= 0) sp[firstIdx] = '1st';
            if (secondIdx >= 0 && secondIdx !== firstIdx) sp[secondIdx] = '2nd';
            return sp;
          };

          if (i > 0) {
            const top = x > first;
            const mid = !top && x > second && x < first;
            const shown = second === -Infinity ? 'nothing yet' : second;
            look(
              `first is ${first}, second is ${shown}, and you read ${x}. What changes?`,
              [
                pick(`${x} becomes first, ${first} drops to second`, top, `${x} beats ${first}, and the old champion is the new runner-up.`, `${x} is not bigger than ${first}.`),
                pick(`${x} becomes second`, mid, `${x} is below first and better than second.`, top ? `${x} beats first too, so it goes to the top.` : x === first ? 'A copy of first is not a second value.' : `${x} does not beat second.`),
                pick('Both places stay as they are', !top && !mid, x === first ? 'A copy of the top value does not count.' : `${x} does not beat second.`, `${x} is good enough to take a place.`)
              ],
              `Next value: ${x}.`,
              { vars: { n, i, first, second: second === -Infinity ? '-inf' : second }, active: [i], special: tags(), pointers: { i } }
            );
          }

          if (x > first) {
            second = first;
            secondIdx = firstIdx;
            first = x;
            firstIdx = i;
            steps.push({
              items: snap(),
              say: `${x} is a new biggest. The old first moves down to second.`,
              vars: { n, i, first, second: second === -Infinity ? '-inf' : second },
              pseudoLine: [3, 4],
              cppLine: [9, 10],
              active: [i],
              compare: [i],
              swapping: [],
              sorted: [],
              special: tags(),
              pointers: { i }
            });
          } else if (x > second && x < first) {
            second = x;
            secondIdx = i;
            steps.push({
              items: snap(),
              say: `${x} is between second and first, so second is now ${second}.`,
              vars: { n, i, first, second },
              pseudoLine: 6,
              cppLine: 12,
              active: [i],
              compare: [i],
              swapping: [],
              sorted: [],
              special: tags(),
              pointers: { i }
            });
          } else {
            steps.push({
              items: snap(),
              say: x === first
                ? `${x} is a copy of first, so nothing changes.`
                : `${x} does not beat second. Nothing changes.`,
              vars: { n, i, first, second: second === -Infinity ? '-inf' : second },
              pseudoLine: 5,
              cppLine: 11,
              active: [i],
              compare: [i],
              swapping: [],
              sorted: [],
              special: tags(),
              pointers: { i }
            });
          }
        }

        const ans = second === -Infinity ? -1 : second;
        const finalTags = {};
        if (firstIdx >= 0) finalTags[firstIdx] = '1st';
        if (secondIdx >= 0 && secondIdx !== firstIdx) finalTags[secondIdx] = '2nd';

        steps.push({
          items: snap(),
          say: ans === -1 ? 'There is no second value. Return -1.' : `Done in one pass! Second largest is ${ans}.`,
          vars: { n, first, second: ans },
          pseudoLine: 7,
          cppLine: 15,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          found: secondIdx >= 0 ? [secondIdx] : [],
          special: finalTags,
          result: ans
        });

        return steps;
      }
    }
  ],
  slips: [
    'Leaving out `x < first`. A second copy of the biggest value then takes second place.',
    'Writing `first = x` before `second = first`, which loses the old champion.',
    'Returning `INT_MIN` instead of $-1$ when there is no second value.'
  ],
  history: 'In 1883 Lewis Carroll, who wrote Alice in Wonderland, published a pamphlet arguing that knockout lawn tennis tournaments often gave second prize to the wrong player. The second best player can meet the best one early and be knocked out.',
  quiz: [
    {
      q: 'What should the method return for $[5, 9, 9]$?',
      choices: [
        {
          text: '$5$',
          why: '$5$ is the biggest value below $9$.',
          right: true
        },
        {
          text: '$9$',
          why: 'The two $9$s are one value, and it is first place.'
        },
        {
          text: '$-1$',
          why: 'There are two different values, $5$ and $9$.'
        }
      ]
    },
    {
      q: 'Every item in the list is $4$. What is the answer?',
      choices: [
        {
          text: '$-1$',
          why: 'There is no value below the biggest one.',
          right: true
        },
        {
          text: '$0$',
          why: 'The task uses $-1$ to say that no answer exists.'
        },
        {
          text: '$4$',
          why: 'There is only one distinct value, so it cannot also be second.'
        }
      ]
    },
    {
      q: 'In the one-pass method someone writes `first = x` before `second = first`. What happens on $[2, 8]$?',
      choices: [
        {
          text: 'Both places hold $8$, and $2$ is lost',
          why: 'By the time `first` is copied it is already $8$.',
          right: true
        },
        {
          text: 'It still returns $2$',
          why: 'The old $2$ was overwritten before it could be saved.'
        },
        {
          text: 'The program loops for ever',
          why: 'The loop visits each value once whatever the update order.'
        }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'The one-pass way looks at each of the $n$ items once. Two readings are also $O(n)$. Sorting first takes $O(n \\log n)$.',
    space: '$O(1)$',
    spaceExplain: 'The one-pass way keeps only `first`, `second` and the current value. The sort-first code here works on a copy of the list, which takes $O(n)$.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/second-largest-element',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/second-largest-element'
  }
};
