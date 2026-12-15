import { L, box, dot, travel, label, bars } from '../../js/art.js';

export default {
  slug: 'next-permutation',
  topic: 'arrays',
  title: 'Next Permutation',
  summary: 'Rearrange an array of numbers in-place into the next lexicographically larger permutation, or wrap around to the smallest ascending order if no larger permutation exists.',
  defaultNumbers: [2, 1, 5, 4, 3, 0],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 2);
    if (Math.random() < 0.2) {
      const nums = Array.from({ length: n }, () => Math.floor(Math.random() * 9));
      return nums.sort((a, b) => b - a);
    }
    const nums = Array.from({ length: n }, () => Math.floor(Math.random() * 9));
    if (Math.random() < 0.3) {
      nums[n - 1] = nums[n - 2];
    }
    return nums;
  },
  expected(input) {
    const a = [...input];
    const n = a.length;
    if (n <= 1) return a;
    let i = n - 2;
    while (i >= 0 && a[i] >= a[i + 1]) i--;
    if (i >= 0) {
      let j = n - 1;
      while (a[j] <= a[i]) j--;
      [a[i], a[j]] = [a[j], a[i]];
    }
    let l = i + 1;
    let r = n - 1;
    while (l < r) {
      [a[l], a[r]] = [a[r], a[l]];
      l++;
      r--;
    }
    return a;
  },
  art: {
    // Shows: bars with a rising pivot in clay followed by a descending tail in blue, with a swap arc
    why:
      bars([30, 18, 62, 50, 38, 12], ['', 'clay', 'blue', 'blue', 'sage', 'blue'], { x0: 26, baseY: 98, w: 20, gap: 8 }) +
      L('M64 70Q106 16 148 54', 'stroke-dasharray="3 3"') +
      travel('M64 70Q106 16 148 54', 'sage', '2.8s') +
      dot(64, 70, 'clay', 3.5) +
      dot(148, 54, 'sage', 3.5) +
      label(110, 118, 'bump pivot, reverse tail'),
    // Shows: a descending suffix flipping cleanly into ascending order like an odometer wheel
    story:
      box(22, 22, 34, 24, 'sand') +
      box(62, 22, 34, 24, 'blue') +
      box(102, 22, 34, 24, 'blue') +
      box(142, 22, 34, 24, 'blue') +
      label(39, 38, '1') +
      label(79, 38, '5') +
      label(119, 38, '4') +
      label(159, 38, '3') +
      L('M119 50V74') +
      L('M114 68L119 74L124 68') +
      box(22, 78, 34, 24, 'sage') +
      box(62, 78, 34, 24, 'sage') +
      box(102, 78, 34, 24, 'sage') +
      box(142, 78, 34, 24, 'sage') +
      label(39, 94, '3') +
      label(79, 94, '1') +
      label(119, 94, '4') +
      label(159, 94, '5') +
      label(110, 120, 'smallest step upward'),
    // Shows: a strictly descending suffix [5, 4, 3] after swapping pivot with 3, asking how to sort it cheaply
    guess:
      box(26, 40, 36, 30, 'sage') +
      box(70, 40, 36, 30, 'blue') +
      box(114, 40, 36, 30, 'blue') +
      box(158, 40, 36, 30, 'blue') +
      label(44, 59, '3') +
      label(88, 59, '5') +
      label(132, 59, '4') +
      label(176, 59, '1') +
      L('M88 34Q132 14 176 34', 'stroke-dasharray="3 3"') +
      dot(88, 34, 'clay', 3.5) +
      dot(176, 34, 'clay', 3.5) +
      label(110, 96, 'tail is still descending') +
      label(110, 116, 'sort or just reverse?')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  vector<vector<int>> fixed = {',
    '    {},',
    '    {1},',
    '    {1, 2},',
    '    {2, 1},',
    '    {3, 2, 1},',
    '    {1, 1, 5},',
    '    {2, 2, 2},',
    '    {2, 1, 5, 4, 3, 0, 0},',
    '    {-3, -1, -2}',
    '  };',
    '  for (auto a : fixed) {',
    '    auto b = a;',
    '    nextPermutation(a);',
    '    next_permutation(b.begin(), b.end());',
    '    if (a != b) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    int n = rand() % 14;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = rand() % 11 - 5;',
    '    auto b = a;',
    '    nextPermutation(a);',
    '    next_permutation(b.begin(), b.end());',
    '    if (a != b) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Generating the very next arrangement in dictionary order lets you step through permutations one at a time without storing them all.',
    uses: [
      {
        title: 'Combinatorial search and testing',
        detail: 'Tools that test every ordering of a small set of tasks or routes advance from one arrangement to the next in $O(n)$ time and $O(1)$ memory.'
      },
      {
        title: 'Standard library permutation iterators',
        detail: 'C++ `std::next_permutation` uses this exact three-step recipe under the hood, handling duplicate values automatically.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'Think of a mechanical odometer where every digit is drawn from a fixed bag of tiles. As long as the rightmost digits are already in descending order, no rearrangement of that tail alone can make a bigger number — just like `99` cannot grow without bumping the digit to its left. Once you bump the rightmost possible pivot by the smallest amount, flipping the descending tail into ascending order resets it to its smallest possible value.'
  },
  guessFirst: {
    question: 'After swapping the pivot `nums[i]` with the rightmost value `nums[j] > nums[i]` in the descending suffix, what order is the suffix `nums[i + 1 .. n - 1]` guaranteed to be in?',
    choices: [
      'Still non-increasing (descending), so a simple $O(n)$ reverse makes it ascending',
      'Completely scrambled, so you must run an $O(n \\log n)$ sort on the suffix',
      'Already sorted in ascending order, so no extra step is needed'
    ],
    correctIndex: 0,
    explanation: 'Because `j` is the rightmost index with `nums[j] > nums[i]`, every element to its left in the suffix is at least `nums[j] > nums[i]`, and every element to its right is at most `nums[i]`. Dropping `nums[i]` into slot `j` preserves the descending order, so reversing it produces the smallest ascending tail.'
  },
  onlyOneNote: 'Listing all $n!$ permutations in sorted order takes $O(n! \\cdot n)$ time and explodes even for small arrays. The pivot-swap-reverse method jumps directly to the next permutation in $O(n)$ time and $O(1)$ extra space.',
  approaches: [
    {
      id: 'pivot-swap-reverse',
      name: 'Pivot, swap & reverse',
      wasteful: null,
      idea: 'Find the rightmost index $i$ where `nums[i] < nums[i + 1]`. Swap `nums[i]` with the rightmost element larger than it, then reverse the suffix `nums[i + 1 .. n - 1]`.',
      hasCallStack: false,
      pseudo: [
        'i = n - 2',
        'while i >= 0 and nums[i] >= nums[i + 1]:',
        '  i = i - 1',
        'if i >= 0:',
        '  j = n - 1',
        '  while nums[j] <= nums[i]:',
        '    j = j - 1',
        '  swap(nums[i], nums[j])',
        'reverse nums[i + 1 .. n - 1]'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'void nextPermutation(vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    if (n <= 1) return;',
        '    int i = n - 2;',
        '    while (i >= 0 && nums[i] >= nums[i + 1]) {',
        '        --i;',
        '    }',
        '    if (i >= 0) {',
        '        int j = n - 1;',
        '        while (nums[j] <= nums[i]) {',
        '            --j;',
        '        }',
        '        swap(nums[i], nums[j]);',
        '    }',
        '    reverse(nums.begin() + i + 1, nums.end());',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'To make the smallest possible increase in dictionary order, where in the array should we make a change?',
          answer: 'Change the rightmost digit that still has a larger digit to its right, bump it to the next larger value in that tail, and arrange the tail in ascending order.',
          code: [
            'find rightmost ascent pivot, swap with next larger in tail, reverse tail'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (backward scans)',
          question: 'Why do both scans walk backward from the right end of the array?',
          answer: 'The first backward scan skips the descending suffix to locate the pivot `i`; the second backward scan finds the smallest value in that descending suffix that is still greater than `nums[i]`.',
          code: [
            'scan i backward while nums[i] >= nums[i + 1]',
            'if pivot i exists:',
            '  scan j backward while nums[j] <= nums[i]',
            '  swap(nums[i], nums[j])',
            'reverse the suffix after i'
          ],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What does each step of the two `while` loops do?',
          answer: 'The first loop decrements `i` past non-increasing pairs; the second decrements `j` past values that are not strictly larger than `nums[i]`.',
          code: [
            'while i >= 0 and nums[i] >= nums[i + 1]:',
            '  i = i - 1',
            'if i >= 0:',
            '  while nums[j] <= nums[i]:',
            '    j = j - 1',
            '  swap(nums[i], nums[j])',
            'reverse nums[i + 1 .. n - 1]'
          ],
          added: [0, 1, 3, 4, 6]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Where do the two indices `i` and `j` start?',
          answer: '`i` starts at `n - 2` (so `nums[i + 1]` is in bounds), and `j` starts at `n - 1` (the rightmost element of the suffix).',
          code: [
            'i = n - 2',
            'while i >= 0 and nums[i] >= nums[i + 1]:',
            '  i = i - 1',
            'if i >= 0:',
            '  j = n - 1',
            '  while nums[j] <= nums[i]:',
            '    j = j - 1',
            '  swap(nums[i], nums[j])',
            'reverse nums[i + 1 .. n - 1]'
          ],
          added: [0, 4]
        },
        {
          label: '5. The decision (strict inequalities for duplicates)',
          question: 'Why must we use `>=` in the first loop and `<=` in the second loop instead of `>` and `<`?',
          answer: 'Equal neighbors cannot create a larger permutation if swapped, so `>=` skips equal elements when finding the pivot and `<=` skips equal elements when choosing the swap partner.',
          code: [
            'i = n - 2',
            'while i >= 0 and nums[i] >= nums[i + 1]:',
            '  i = i - 1',
            'if i >= 0:',
            '  j = n - 1',
            '  while nums[j] <= nums[i]:',
            '    j = j - 1',
            '  swap(nums[i], nums[j])',
            'reverse nums[i + 1 .. n - 1]'
          ],
          added: [1, 5]
        },
        {
          label: '6. The edges (already largest & tiny arrays)',
          question: 'What happens if the entire array is descending (or has length $0$ or $1$)?',
          answer: 'Then `i` drops to `-1`, the `if i >= 0` swap block is skipped, and `reverse nums[0 .. n - 1]` wraps the array cleanly back to ascending order.',
          code: [
            'i = n - 2',
            'while i >= 0 and nums[i] >= nums[i + 1]:',
            '  i = i - 1',
            'if i >= 0:',
            '  j = n - 1',
            '  while nums[j] <= nums[i]:',
            '    j = j - 1',
            '  swap(nums[i], nums[j])',
            'reverse nums[i + 1 .. n - 1]'
          ],
          added: [3, 8]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        if (n <= 1) {
          steps.push({
            items: snap(),
            say: 'Array has fewer than 2 elements — already its own next permutation.',
            vars: { n },
            pseudoLine: 8,
            cppLine: 6,
            active: [],
            compare: [],
            swapping: [],
            sorted: n === 1 ? [0] : [],
            special: {},
            result: arr.map((it) => it.val)
          });
          return steps;
        }

        let i = n - 2;
        steps.push({
          items: snap(),
          say: `Start at i = ${i} and walk left to find the rightmost index where nums[i] < nums[i + 1].`,
          vars: { n, i },
          pseudoLine: 0,
          cppLine: 7,
          active: [i, i + 1],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          pointers: { i }
        });

        while (i >= 0 && arr[i].val >= arr[i + 1].val) {
          steps.push({
            items: snap(),
            say: `nums[${i}] (${arr[i].val}) >= nums[${i + 1}] (${arr[i + 1].val}). Still descending; move i left.`,
            vars: { n, i },
            pseudoLine: [1, 2],
            cppLine: [8, 9],
            active: [i, i + 1],
            compare: [i, i + 1],
            swapping: [],
            sorted: [],
            special: {},
            pointers: { i }
          });
          i--;
        }

        if (i >= 0) {
          steps.push({
            items: snap(),
            say: `Pivot found! nums[${i}] (${arr[i].val}) < nums[${i + 1}] (${arr[i + 1].val}).`,
            vars: { n, i },
            pseudoLine: 3,
            cppLine: 11,
            active: [i],
            compare: [i, i + 1],
            swapping: [],
            sorted: [],
            special: { [i]: 'pivot' },
            pointers: { i }
          });

          let j = n - 1;
          while (arr[j].val <= arr[i].val) {
            steps.push({
              items: snap(),
              say: `nums[${j}] (${arr[j].val}) <= pivot (${arr[i].val}). Move j left.`,
              vars: { n, i, j },
              pseudoLine: [5, 6],
              cppLine: [13, 14],
              active: [j],
              compare: [i, j],
              swapping: [],
              sorted: [],
              special: { [i]: 'pivot' },
              pointers: { i, j }
            });
            j--;
          }

          steps.push({
            items: snap(),
            say: `Found rightmost value larger than pivot: nums[${j}] = ${arr[j].val}. Swap with nums[${i}] = ${arr[i].val}.`,
            vars: { n, i, j },
            pseudoLine: 7,
            cppLine: 16,
            active: [i, j],
            compare: [i, j],
            swapping: [],
            sorted: [],
            special: { [i]: 'pivot', [j]: 'next' },
            pointers: { i, j }
          });

          const tmp = arr[i];
          arr[i] = arr[j];
          arr[j] = tmp;

          steps.push({
            items: snap(),
            say: `Swapped index ${i} and ${j}. Now reverse the descending tail [${i + 1}..${n - 1}].`,
            vars: { n, i, j },
            pseudoLine: 7,
            cppLine: 16,
            active: [],
            compare: [],
            swapping: [i, j],
            sorted: [],
            special: { [i]: 'bumped' },
            pointers: { i }
          });
        } else {
          steps.push({
            items: snap(),
            say: 'Entire array is descending (the last permutation). Reverse the whole array to wrap around.',
            vars: { n, i },
            pseudoLine: 8,
            cppLine: 18,
            active: [],
            compare: [],
            swapping: [],
            sorted: [],
            special: {}
          });
        }

        let left = i + 1;
        let right = n - 1;
        while (left < right) {
          const tmp = arr[left];
          arr[left] = arr[right];
          arr[right] = tmp;
          steps.push({
            items: snap(),
            say: `Reverse tail: swap index ${left} (${arr[left].val}) and index ${right} (${arr[right].val}).`,
            vars: { left, right },
            pseudoLine: 8,
            cppLine: 18,
            active: [],
            compare: [],
            swapping: [left, right],
            sorted: [],
            special: i >= 0 ? { [i]: 'bumped' } : {},
            pointers: { left, right },
            range: [i + 1, n - 1]
          });
          left++;
          right--;
        }

        const result = arr.map((it) => it.val);
        steps.push({
          items: snap(),
          say: `Done! Next permutation is [${result.join(', ')}].`,
          vars: { n },
          pseudoLine: 8,
          cppLine: 18,
          active: [],
          compare: [],
          swapping: [],
          sorted: Array.from({ length: n }, (_, k) => k),
          special: {},
          result
        });

        return steps;
      }
    }
  ],
  slips: [
    'Using `>` instead of `>=` when searching for the pivot (or `<` instead of `<=` when searching for `j`), which breaks on duplicate values.',
    'Forgetting to handle `i == -1` when the entire array is already in descending order — indexing `nums[-1]` crashes instead of reversing the whole array.',
    'Sorting the suffix instead of reversing it, which wastes $O(n \\log n)$ time when the suffix is guaranteed to be descending.'
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'At most three linear scans: finding the pivot, finding the swap partner, and reversing the suffix.',
    space: '$O(1)$',
    spaceExplain: 'All swaps and reversals happen in-place with just a few index variables.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/next-permutation',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/recursion-and-backtracking/next-permutation'
  }
};
