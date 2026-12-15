import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'count-inversions',
  topic: 'arrays',
  title: 'Count Inversions',
  summary: 'Count the number of out-of-order pairs `(i, j)` in an array where $i < j$ and `nums[i] > nums[j]`.',
  defaultNumbers: [5, 3, 2, 4, 1],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 2);
    const nums = Array.from({ length: n }, () => Math.floor(Math.random() * 15) - 3);
    if (Math.random() < 0.15) return nums.sort((a, b) => a - b);
    if (Math.random() < 0.3) nums[n - 1] = nums[1];
    return nums;
  },
  expected(input) {
    let count = 0;
    for (let i = 0; i < input.length; i++) {
      for (let j = i + 1; j < input.length; j++) {
        if (input[i] > input[j]) count++;
      }
    }
    return count;
  },
  art: {
    // Shows: two sorted halves where one right item smaller than left[i] beats the entire remaining left slice
    why:
      box(16, 26, 26, 26, 'sage') +
      box(46, 26, 26, 26, 'clay') +
      box(76, 26, 26, 26, 'clay') +
      label(29, 43, '2') +
      label(59, 43, '5') +
      label(89, 43, '7') +
      box(126, 26, 26, 26, 'blue') +
      box(156, 26, 26, 26, 'sand') +
      box(186, 26, 26, 26, 'sand') +
      label(139, 43, '3') +
      label(169, 43, '6') +
      label(199, 43, '9') +
      L('M139 54C139 80 59 80 59 54M139 54C139 80 89 80 89 54') +
      travel('M139 54C139 80 59 80 59 54', 'clay', '2.8s') +
      label(110, 102, '3 < 5 => beats 5 and 7 at once') +
      label(110, 118, '+ (mid - left + 1) inversions'),
    // Shows: two rankings of 4 items with crossing lines between positions (Kendall tau distance)
    story:
      box(26, 16, 28, 22, 'blue') +
      box(72, 16, 28, 22, 'blue') +
      box(118, 16, 28, 22, 'blue') +
      box(164, 16, 28, 22, 'blue') +
      label(40, 31, 'A') +
      label(86, 31, 'B') +
      label(132, 31, 'C') +
      label(178, 31, 'D') +
      L('M40 38L86 78M86 38L40 78M132 38L178 78M178 38L132 78') +
      dot(63, 58, 'clay', 3.5) +
      dot(155, 58, 'clay', 3.5) +
      box(26, 78, 28, 22, 'sage') +
      box(72, 78, 28, 22, 'sage') +
      box(118, 78, 28, 22, 'sage') +
      box(164, 78, 28, 22, 'sage') +
      label(40, 93, 'B') +
      label(86, 93, 'A') +
      label(132, 93, 'D') +
      label(178, 93, 'C') +
      label(110, 118, 'crossings = inversions'),
    // Shows: a strictly descending array of 5 items with a question mark for the maximum possible inversions
    guess:
      box(18, 34, 32, 28, 'clay') +
      box(56, 34, 32, 28, 'clay') +
      box(94, 34, 32, 28, 'clay') +
      box(132, 34, 32, 28, 'clay') +
      box(170, 34, 32, 28, 'clay') +
      label(34, 52, '5') +
      label(72, 52, '4') +
      label(110, 52, '3') +
      label(148, 52, '2') +
      label(186, 52, '1') +
      label(110, 92, 'reverse-sorted n items') +
      label(110, 112, 'max inversions = ?')
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    long long cnt = 0;',
    '    int n = static_cast<int>(a.size());',
    '    for (int i = 0; i < n; ++i) {',
    '      for (int j = i + 1; j < n; ++j) {',
    '        if (a[i] > a[j]) ++cnt;',
    '      }',
    '    }',
    '    return cnt;',
    '  };',
    '  vector<vector<int>> fixed = {',
    '    {},',
    '    {7},',
    '    {1, 2, 3, 4, 5},',
    '    {5, 4, 3, 2, 1},',
    '    {5, 3, 2, 4, 1},',
    '    {2, 2, 2, 2},',
    '    {2, 2, 1},',
    '    {-1, -5, 0, -5, 3}',
    '  };',
    '  for (const auto& a : fixed) {',
    '    if (numberOfInversions(a) != ref(a)) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    int n = rand() % 35;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = rand() % 30 - 15;',
    '    if (numberOfInversions(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Inversion count measures exactly how far an array is from being sorted — and merge sort counts billions of pairs in bulk without inspecting them one by one.',
    uses: [
      {
        title: 'Comparing two rankings',
        detail: 'Recommendation engines and statistics compare how similarly two lists rank the same items by counting how many pairs disagree in order.'
      },
      {
        title: 'Measuring presortedness',
        detail: 'Insertion sort performs exactly one shift per inversion, so inversion count predicts whether a list is nearly sorted.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'If you write two rankings of the same items in two rows and draw a straight line connecting each matching item, the number of line crossings is the exact inversion count. In statistics this is called the Kendall tau distance. Counting inversions during merge sort works because once both halves are sorted, a single right-half element that beats `a[left]` automatically beats every remaining element in the left half all at once.'
  },
  guessFirst: {
    question: 'In a strictly descending array of $n$ distinct elements (like `[5, 4, 3, 2, 1]`), how many inversions are there?',
    choices: [
      '$n(n - 1) / 2$ — every single pair `(i, j)` with $i < j$ is inverted',
      '$n - 1$ — only adjacent pairs are inverted',
      '$n^2$ — every element is inverted with every element'
    ],
    correctIndex: 0,
    explanation: 'Every pair of indices `0 <= i < j < n` satisfies `nums[i] > nums[j]`. There are $\\binom{n}{2} = n(n - 1)/2$ such pairs (for $n = 5$, that is $5 \\times 4 / 2 = 10$ inversions).'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'brute',
      name: 'Check every pair',
      wasteful: null,
      idea: 'Test every pair of indices `(i, j)` with $i < j$ and increment `count` whenever `nums[i] > nums[j]`.',
      hasCallStack: false,
      pseudo: [
        'count = 0',
        'for i from 0 to n - 2:',
        '  for j from i + 1 to n - 1:',
        '    if nums[i] > nums[j]:',
        '      count = count + 1',
        'return count'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'long long numberOfInversions(vector<int> nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    long long count = 0;',
        '    for (int i = 0; i < n - 1; ++i) {',
        '        for (int j = i + 1; j < n; ++j) {',
        '            if (nums[i] > nums[j]) {',
        '                ++count;',
        '            }',
        '        }',
        '    }',
        '    return count;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is the direct definition of an inversion?',
          answer: 'Look at every pair where `i` comes before `j`, and count how many times the left value is strictly larger than the right value.',
          code: [
            'check every pair (i, j) with i < j and count when nums[i] > nums[j]'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (pair loops)',
          question: 'How do we visit every index pair `(i, j)` with $i < j$ once?',
          answer: 'Loop `i` across the array, and for each `i` loop `j` from `i + 1` to the end.',
          code: [
            'for i from 0 to n - 2:',
            '  for j from i + 1 to n - 1:',
            '    test pair (nums[i], nums[j])'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What comparison do we make for each `(i, j)` pair?',
          answer: 'Check whether `nums[i]` is strictly greater than `nums[j]`.',
          code: [
            'for i from 0 to n - 2:',
            '  for j from i + 1 to n - 1:',
            '    if nums[i] > nums[j]:',
            '      count = count + 1'
          ],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What variable accumulates the answer before the loops start?',
          answer: 'Start `count = 0` (using 64-bit `long long` in C++ because up to $n(n - 1)/2$ inversions can exceed 32-bit `int`).',
          code: [
            'count = 0',
            'for i from 0 to n - 2:',
            '  for j from i + 1 to n - 1:',
            '    if nums[i] > nums[j]:',
            '      count = count + 1'
          ],
          added: [0]
        },
        {
          label: '5. The decision (strict greater-than)',
          question: 'Does an equal pair like `(2, 2)` count as an inversion?',
          answer: 'No — an inversion requires `nums[i] > nums[j]` strictly, because equal elements are not out of order.',
          code: [
            'count = 0',
            'for i from 0 to n - 2:',
            '  for j from i + 1 to n - 1:',
            '    if nums[i] > nums[j]:',
            '      count = count + 1'
          ],
          added: [3]
        },
        {
          label: '6. The edges (empty, single, already sorted)',
          question: 'What happens if `n <= 1` or the array is already sorted?',
          answer: 'When `n <= 1`, the outer loop runs 0 times; when sorted, `nums[i] > nums[j]` is always false. Either way, `return count` returns `0`.',
          code: [
            'count = 0',
            'for i from 0 to n - 2:',
            '  for j from i + 1 to n - 1:',
            '    if nums[i] > nums[j]:',
            '      count = count + 1',
            'return count'
          ],
          added: [5]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        let count = 0;
        steps.push({
          items: snap(),
          say: 'Start with count = 0. Test every pair (i, j) with i < j.',
          vars: { n, count: 0 },
          pseudoLine: 0,
          cppLine: 5,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n - 1; i++) {
          for (let j = i + 1; j < n; j++) {
            const inv = arr[i].val > arr[j].val;
            if (inv) count++;
            steps.push({
              items: snap(),
              say: inv
                ? `nums[${i}] (${arr[i].val}) > nums[${j}] (${arr[j].val}) -> inversion! count = ${count}.`
                : `nums[${i}] (${arr[i].val}) <= nums[${j}] (${arr[j].val}) -> in order.`,
              vars: { i, j, count },
              pseudoLine: inv ? [3, 4] : 3,
              cppLine: inv ? [8, 9] : 8,
              active: inv ? [i, j] : [],
              compare: [i, j],
              swapping: [],
              sorted: [],
              special: {},
              pointers: { i, j }
            });
          }
        }

        steps.push({
          items: snap(),
          say: `All pairs checked! Total inversions = ${count}.`,
          vars: { n, count },
          pseudoLine: 5,
          cppLine: 13,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          result: count
        });

        return steps;
      }
    },
    {
      id: 'merge-sort',
      name: 'Count during merge sort',
      wasteful: 'Checking pairs one by one takes $O(n^2)$ time because it never reuses ordering information from earlier comparisons.',
      idea: 'Split the array in half, recursively count and sort both halves, then during the merge: whenever `a[left] > a[right]`, every remaining item in `a[left..mid]` forms an inversion with `a[right]`, adding `mid - left + 1` in one step.',
      hasCallStack: true,
      vizMode: 'merge',
      pseudo: [
        'procedure sortAndCount(a, low, high):',
        '  if low >= high: return 0',
        '  mid = floor((low + high) / 2)',
        '  cnt = sortAndCount(a, low, mid) + sortAndCount(a, mid + 1, high)',
        '  return cnt + mergeAndCount(a, low, mid, high)',
        'procedure mergeAndCount(a, low, mid, high):',
        '  left = low, right = mid + 1, temp = [], cnt = 0',
        '  while left <= mid and right <= high:',
        '    if a[left] <= a[right]:',
        '      append a[left] to temp; left = left + 1',
        '    else:',
        '      append a[right] to temp; right = right + 1',
        '      cnt = cnt + (mid - left + 1)',
        '  append any leftover items from left..mid and right..high to temp',
        '  copy temp back into a[low..high]',
        '  return cnt'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'long long mergeAndCount(vector<int>& a, int low, int mid, int high) {',
        '    vector<int> temp;',
        '    int left = low, right = mid + 1;',
        '    long long cnt = 0;',
        '    while (left <= mid && right <= high) {',
        '        if (a[left] <= a[right]) {',
        '            temp.push_back(a[left++]);',
        '        } else {',
        '            temp.push_back(a[right++]);',
        '            cnt += (mid - left + 1);',
        '        }',
        '    }',
        '    while (left <= mid) temp.push_back(a[left++]);',
        '    while (right <= high) temp.push_back(a[right++]);',
        '    for (int i = low; i <= high; ++i) a[i] = temp[i - low];',
        '    return cnt;',
        '}',
        '',
        'long long sortAndCount(vector<int>& a, int low, int high) {',
        '    if (low >= high) return 0;',
        '    int mid = low + (high - low) / 2;',
        '    long long cnt = sortAndCount(a, low, mid);',
        '    cnt += sortAndCount(a, mid + 1, high);',
        '    cnt += mergeAndCount(a, low, mid, high);',
        '    return cnt;',
        '}',
        '',
        'long long numberOfInversions(vector<int> nums) {',
        '    return sortAndCount(nums, 0, static_cast<int>(nums.size()) - 1);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How does sorting two halves first let us count cross-half inversions in bulk?',
          answer: 'When `a[left] > a[right]` during a merge, every element from `left` through `mid` is at least `a[left]`, so all `mid - left + 1` of them form inversions with `a[right]` at once.',
          code: [
            'sort and count each half, then count cross-half inversions in bulk while merging'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (divide & merge)',
          question: 'Into what three counts does `sortAndCount(low, high)` split the inversions?',
          answer: 'Inversions inside the left half, inversions inside the right half, and cross-half inversions found while merging the two sorted halves.',
          code: [
            'procedure sortAndCount(a, low, high):',
            '  mid = floor((low + high) / 2)',
            '  cnt = sortAndCount(a, low, mid) + sortAndCount(a, mid + 1, high)',
            '  return cnt + mergeAndCount(a, low, mid, high)'
          ],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Inside `mergeAndCount`, how do `left` and `right` advance as we build `temp`?',
          answer: 'Compare `a[left]` and `a[right]`, append the smaller one to `temp`, and advance that pointer; afterward copy any leftovers and write `temp` back to `a[low..high]`.',
          code: [
            'procedure mergeAndCount(a, low, mid, high):',
            '  while left <= mid and right <= high:',
            '    if a[left] <= a[right]:',
            '      append a[left] to temp; left = left + 1',
            '    else:',
            '      append a[right] to temp; right = right + 1',
            '  append any leftover items from left..mid and right..high to temp',
            '  copy temp back into a[low..high]'
          ],
          added: [0, 1, 2, 3, 4, 5, 6, 7]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What state does `mergeAndCount` initialize before its `while` loop?',
          answer: 'Two pointers `left = low` and `right = mid + 1`, an empty buffer `temp = []`, and a counter `cnt = 0`.',
          code: [
            'procedure mergeAndCount(a, low, mid, high):',
            '  left = low, right = mid + 1, temp = [], cnt = 0',
            '  while left <= mid and right <= high:',
            '    if a[left] <= a[right]:',
            '      append a[left] to temp; left = left + 1',
            '    else:',
            '      append a[right] to temp; right = right + 1',
            '  append any leftover items from left..mid and right..high to temp',
            '  copy temp back into a[low..high]',
            '  return cnt'
          ],
          added: [1, 9]
        },
        {
          label: '5. The decision (bulk inversion count)',
          question: 'In which branch do we add inversions, and why is `<=` required in the `if` branch?',
          answer: 'Only in the `else` branch (`a[left] > a[right]`): add `mid - left + 1`. Using `<=` in the `if` branch ensures equal elements never trigger false inversions.',
          code: [
            'procedure mergeAndCount(a, low, mid, high):',
            '  left = low, right = mid + 1, temp = [], cnt = 0',
            '  while left <= mid and right <= high:',
            '    if a[left] <= a[right]:',
            '      append a[left] to temp; left = left + 1',
            '    else:',
            '      append a[right] to temp; right = right + 1',
            '      cnt = cnt + (mid - left + 1)',
            '  append any leftover items from left..mid and right..high to temp',
            '  copy temp back into a[low..high]',
            '  return cnt'
          ],
          added: [7]
        },
        {
          label: '6. The edges (base case & empty array)',
          question: 'When does recursion stop, and what if the input array is empty?',
          answer: 'When `low >= high` (0 or 1 elements), there are no pairs to invert, so `return 0` immediately — which also handles an empty array where `high = -1`.',
          code: [
            'procedure sortAndCount(a, low, high):',
            '  if low >= high: return 0',
            '  mid = floor((low + high) / 2)',
            '  cnt = sortAndCount(a, low, mid) + sortAndCount(a, mid + 1, high)',
            '  return cnt + mergeAndCount(a, low, mid, high)',
            'procedure mergeAndCount(a, low, mid, high):',
            '  left = low, right = mid + 1, temp = [], cnt = 0',
            '  while left <= mid and right <= high:',
            '    if a[left] <= a[right]:',
            '      append a[left] to temp; left = left + 1',
            '    else:',
            '      append a[right] to temp; right = right + 1',
            '      cnt = cnt + (mid - left + 1)',
            '  append any leftover items from left..mid and right..high to temp',
            '  copy temp back into a[low..high]',
            '  return cnt'
          ],
          added: [0, 1, 2, 3, 4]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const stack = [];
        const snap = () => arr.map((it) => ({ ...it }));
        let total = 0;

        if (n <= 1) {
          steps.push({
            items: snap(),
            say: 'Fewer than 2 elements -> 0 inversions.',
            vars: { n, total: 0 },
            pseudoLine: 1,
            cppLine: 22,
            active: [],
            compare: [],
            swapping: [],
            sorted: n === 1 ? [0] : [],
            special: {},
            callStack: [],
            result: 0
          });
          return steps;
        }

        function mergeAndCount(low, mid, high) {
          const temp = [];
          let left = low;
          let right = mid + 1;
          let cnt = 0;

          steps.push({
            items: snap(),
            say: `Merge sorted halves [${low}..${mid}] and [${mid + 1}..${high}] while counting cross-inversions.`,
            vars: { low, mid, high, total },
            pseudoLine: 6,
            cppLine: 5,
            active: [],
            compare: [],
            swapping: [],
            sorted: [],
            special: {},
            range: [low, high],
            split: mid,
            callStack: [...stack]
          });

          while (left <= mid && right <= high) {
            if (arr[left].val <= arr[right].val) {
              temp.push(arr[left]);
              steps.push({
                items: snap(),
                say: `a[${left}] (${arr[left].val}) <= a[${right}] (${arr[right].val}) -> take left, +0 inversions.`,
                vars: { left, right, total },
                pseudoLine: [8, 9],
                cppLine: [8, 9],
                active: [left],
                compare: [left, right],
                swapping: [],
                sorted: [],
                special: {},
                pointers: { left, right },
                range: [low, high],
                split: mid,
                callStack: [...stack]
              });
              left++;
            } else {
              const add = mid - left + 1;
              cnt += add;
              total += add;
              temp.push(arr[right]);
              const invLeft = [];
              for (let k = left; k <= mid; k++) invLeft.push(k);
              steps.push({
                items: snap(),
                say: `a[${left}] (${arr[left].val}) > a[${right}] (${arr[right].val}) -> all ${add} remaining left item(s) beat ${arr[right].val}! total = ${total}.`,
                vars: { left, right, added: add, total },
                pseudoLine: [11, 12],
                cppLine: [11, 12],
                active: [...invLeft, right],
                compare: [left, right],
                swapping: [],
                sorted: [],
                special: { [right]: `+${add}` },
                pointers: { left, right },
                range: [low, high],
                split: mid,
                callStack: [...stack]
              });
              right++;
            }
          }

          while (left <= mid) temp.push(arr[left++]);
          while (right <= high) temp.push(arr[right++]);

          for (let i = low; i <= high; i++) {
            arr[i] = temp[i - low];
          }

          const mergedIdx = [];
          for (let i = low; i <= high; i++) mergedIdx.push(i);
          steps.push({
            items: snap(),
            say: `Merged [${low}..${high}] in sorted order (found ${cnt} cross-inversions, total = ${total}).`,
            vars: { low, high, added: cnt, total },
            pseudoLine: 14,
            cppLine: 17,
            active: mergedIdx,
            compare: [],
            swapping: [],
            sorted: [],
            special: {},
            range: [low, high],
            callStack: [...stack]
          });

          return cnt;
        }

        function sortAndCount(low, high) {
          stack.push(`sort(${low}, ${high})`);
          if (low >= high) {
            stack.pop();
            return 0;
          }
          const mid = Math.floor((low + high) / 2);
          let cnt = sortAndCount(low, mid);
          cnt += sortAndCount(mid + 1, high);
          cnt += mergeAndCount(low, mid, high);
          stack.pop();
          return cnt;
        }

        const ans = sortAndCount(0, n - 1);
        steps.push({
          items: snap(),
          say: `Array sorted and all inversions counted! Total inversions = ${ans}.`,
          vars: { total: ans },
          pseudoLine: 4,
          cppLine: 27,
          active: [],
          compare: [],
          swapping: [],
          sorted: Array.from({ length: n }, (_, k) => k),
          special: {},
          callStack: [],
          result: ans
        });

        return steps;
      }
    }
  ],
  slips: [
    'Using `<` instead of `<=` when comparing `a[left]` and `a[right]` during merge, which wrongly counts equal elements as inversions.',
    'Adding `1` instead of `mid - left + 1` when `a[left] > a[right]`, missing all larger elements sitting after `left` in the sorted left half.',
    'Using 32-bit `int` for the inversion count when $n$ can be large — $n(n - 1)/2$ overflows `int` once $n > 65{,}536$.'
  ],
  cost: {
    time: '$O(n \\log n)$',
    timeExplain: 'Each of the $\\log_2 n$ merge levels scans all $n$ elements once while counting cross-inversions in bulk.',
    space: '$O(n)$',
    spaceExplain: 'Merge sort uses a temporary buffer of up to $n$ elements plus $O(\\log n)$ recursion stack space.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/count-inversions',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sorting/count-inversions-in-an-array-using-merge-sort'
  }
};
