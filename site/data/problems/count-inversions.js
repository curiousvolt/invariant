import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'count-inversions',
  topic: 'arrays',
  title: 'Count Inversions',
  summary: 'Count the pairs that are in the wrong order: an earlier number at position $i$ that is bigger than a later number at position $j$.',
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
    hook: 'This count says how far a list is from being sorted, and merge sort can count many pairs at once without looking at each one.',
    uses: [
      {
        title: 'Comparing two rankings',
        detail: 'Two people rank the same films. Count the pairs they put in opposite orders.'
      },
      {
        title: 'How nearly sorted is it?',
        detail: 'Insertion sort makes exactly one shift for each such pair, so a small count means little work.'
      }
    ]
  },
  story: {
    title: 'Crossing lines',
    text: 'Write two rankings of the same items in two rows and draw a straight line from each item to its twin. Every place where two lines cross is a pair ranked the other way round.'
  },
  guessFirst: {
    question: 'Five runners finish a race in exactly the reverse of the order everyone predicted. You count every pair of runners who ended up the wrong way round. What do you get?',
    choices: [
      [
        '$4$: only neighbours count',
        'Runners far apart are also in the wrong order.'
      ],
      [
        '$25$: five runners times five',
        'That counts each pair twice, and runners against themselves.'
      ],
      '$10$: every pair is the wrong way round'
    ],
    correctIndex: 2,
    explanation: 'With five runners there are $5 \\times 4 / 2 = 10$ pairs, and all of them are reversed. For $n$ items the most you can get is $n(n - 1) / 2$.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'brute',
      name: 'Check every pair',
      wasteful: null,
      idea: 'Look at every pair with the first position $i$ before the second position $j$, and count the pairs where the earlier number is bigger.',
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
          question: 'Books on a shelf should go from small to large. How do you measure how mixed up they are?',
          answer: 'Check every pair of books and count the pairs standing the wrong way round.',
          choices: [
            { text: 'Count the pairs that are the wrong way round', why: 'Every bit of disorder is a pair in the wrong order.', right: true },
            { text: 'Count the books not in their final place', why: 'That says nothing about how far out they are.' },
            { text: 'Count only neighbours in the wrong order', why: 'A big book far to the left is wrong against many, not one.' }
          ],
          code: [
            'check every pair (i, j) with i < j and count when nums[i] > nums[j]'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (pair loops)',
          question: 'How do you visit each pair exactly once?',
          answer: 'For each position $i$, look at every position $j$ after it.',
          choices: [
            { text: 'For each $i$, only $j = i + 1$', why: 'That checks neighbours only.' },
            { text: 'For each $i$, every $j$ after it', why: 'Each pair is met once, earlier item first.', right: true },
            { text: 'For each $i$, every $j$ from $0$', why: 'Each pair would be seen twice.' }
          ],
          code: [
            'for i from 0 to n - 2:',
            '  for j from i + 1 to n - 1:',
            '    test pair (nums[i], nums[j])'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The earlier number is $7$ and the later one is $4$. What happens?',
          answer: 'The earlier one is bigger, so the count goes up by $1$.',
          choices: [
            { text: 'Add one', why: 'This is one pair in the wrong order.', right: true },
            { text: 'Add $3$, the gap between them', why: 'You count pairs, not the size of the gap.' },
            { text: 'Swap them', why: 'Counting must not change the list.' }
          ],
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
          question: 'What do you keep, and what type should it be in C++?',
          answer: 'A `count` starting at $0$, held in `long long` because it can grow to about $n^2 / 2$.',
          choices: [
            { text: 'One big-enough counter', why: 'A single running total is all you need.', right: true },
            { text: 'A list of all the wrong pairs', why: 'Only the number of pairs is asked for.' },
            { text: 'A sorted copy of the list', why: 'Comparing pairs does not need one.' }
          ],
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
          question: 'Both numbers are $2$. Does the pair count?',
          answer: 'No. Equal numbers are not out of order.',
          choices: [
            { text: 'Yes, the first is not smaller', why: 'The rule needs the first to be strictly bigger.' },
            { text: 'No, neither is bigger', why: 'Only a strictly bigger earlier number counts.', right: true },
            { text: 'Yes, they could be swapped', why: 'Swapping them changes nothing.' }
          ],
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
          question: 'The list is already sorted. What comes out?',
          answer: '$0$. A list of one item or none also gives $0$.',
          choices: [
            { text: '$0$', why: 'The test is never true.', right: true },
            { text: '$n$', why: 'Every pair is in order.' },
            { text: '$-1$', why: 'A count of zero is a real answer.' }
          ],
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
          say: 'Start with count = 0 and test every pair, the earlier position first.',
          vars: { n, count: 0 },
          pseudoLine: 0,
          cppLine: 5,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        let asked = 0;
        for (let i = 0; i < n - 1; i++) {
          for (let j = i + 1; j < n; j++) {
            const inv = arr[i].val > arr[j].val;
            const look = asked < 3 ? (asked++, {
              say: `Compare position ${i} (${arr[i].val}) with position ${j} (${arr[j].val}).`,
              ask: {
                q: `The earlier number is ${arr[i].val} and the later one is ${arr[j].val}. What do you do?`,
                choices: [
                  { text: 'Leave the count alone', why: inv ? `${arr[i].val} is bigger, so they are in the wrong order.` : 'The earlier one is not bigger.', right: !inv },
                  { text: 'Swap the two numbers', why: 'You are only counting. The list stays as it is.' },
                  { text: 'Add one to the count', why: inv ? 'The earlier number is bigger.' : 'The earlier number is not bigger.', right: inv }
                ]
              },
              vars: { i, j, count },
              active: [],
              pseudoLine: 3,
              cppLine: 8
            }) : null;
            if (inv) count++;
            steps.push({
              items: snap(),
              say: inv
                ? `${arr[i].val} comes before ${arr[j].val} and is bigger. count = ${count}.`
                : `${arr[i].val} and ${arr[j].val} are in order.`,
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
            if (look) Object.assign(steps[steps.length - 1], look);
          }
        }

        steps.push({
          items: snap(),
          say: `Every pair has been checked. Wrong-order pairs: ${count}.`,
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
      wasteful: 'Checking pairs one by one forgets everything it learned about the order of the earlier ones.',
      idea: 'Split the list in half, count and sort each half, then merge. When a right number is smaller than the next left number, it is also smaller than every left number still waiting, so add them all at once.',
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
          question: 'Both halves are sorted. The next left card is $6$ and the next right card is $3$. What do you learn about the other left cards?',
          answer: 'They are at least $6$, so they all beat the $3$ too. Count them all in one go.',
          choices: [
            { text: 'They all beat the $3$ too', why: 'Everything after $6$ is at least $6$.', right: true },
            { text: 'Nothing, check each of them', why: 'The left half is sorted, so you already know they are bigger.' },
            { text: 'They are all smaller than $3$', why: 'In a sorted half, later cards are bigger.' }
          ],
          code: [
            'sort and count each half, then count cross-half inversions in bulk while merging'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (divide & merge)',
          question: 'Where can a wrong-order pair be, once the list is cut in two?',
          answer: 'Both in the left half, both in the right half, or one in each.',
          choices: [
            { text: 'Inside either half, or across the two', why: 'The three cases cover every pair once.', right: true },
            { text: 'Only across the two halves', why: 'Pairs inside one half must be counted as well.' },
            { text: 'Only inside the halves', why: 'A large left number and a small right number also make a pair.' }
          ],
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
          question: 'How does the merge choose the next item?',
          answer: 'Compare `a[left]` with `a[right]`, move the smaller into `temp`, and step that finger on. At the end copy `temp` back.',
          choices: [
            { text: 'Take the bigger one', why: 'The list is being sorted from small to large.' },
            { text: 'Take the smaller of the two front items', why: 'That keeps `temp` in order.', right: true },
            { text: 'Always take from the left first', why: 'The result would not be sorted.' }
          ],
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
          question: 'What does the merge keep track of?',
          answer: '`left` and `right` fingers, the spare list `temp`, and a counter `cnt`.',
          choices: [
            { text: 'Two fingers, a spare list and a count', why: 'That is enough to merge and count together.', right: true },
            { text: 'Only the two fingers', why: 'The count and the merged items need somewhere to go.' },
            { text: 'A record of every wrong pair', why: 'Only the total is needed.' }
          ],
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
          question: '`a[left]` and `a[right]` are both $5$. Which do you take, and what do you add?',
          answer: 'Take the left one and add nothing. Only when `a[left]` is bigger do you add `mid - left + 1`.',
          choices: [
            { text: 'Take the left one, add nothing', why: 'That is why the test is `<=`.', right: true },
            { text: 'Take the right one and add the waiting left items', why: 'Equal numbers are not out of order.' },
            { text: 'Take both and add one', why: 'An equal pair is not counted.' }
          ],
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
          question: 'When does the splitting stop?',
          answer: 'When a piece has one item or none, `low >= high`: there are no pairs in it.',
          choices: [
            { text: 'When a piece is sorted', why: 'Checking that costs extra work each time.' },
            { text: 'When a piece has at most one item', why: 'One item alone cannot be out of order.', right: true },
            { text: 'When a piece has two items', why: 'Two items can still be in the wrong order.' }
          ],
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
            say: 'With fewer than two numbers there are no pairs, so the answer is 0.',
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

        let asked = 0;
        const mergeAsk = (left, right, mid) => {
          const l = arr[left].val;
          const r = arr[right].val;
          const waiting = mid - left + 1;
          return {
            say: `Left front: ${l}. Right front: ${r}. Left items still waiting: ${waiting}.`,
            ask: {
              q: `Left front is ${l}, right front is ${r}, and ${waiting} ${waiting === 1 ? 'left item is' : 'left items are'} waiting. What happens?`,
              choices: [
                { text: `Take ${r} from the right, add ${waiting}`, why: l > r ? `Every waiting left item beats ${r}.` : `${l} is not bigger than ${r}.`, right: l > r },
                { text: `Take ${l} from the left, add nothing`, why: l <= r ? 'It is not bigger than the right front, so no pair is out of order.' : `${r} is smaller and must come first.`, right: l <= r },
                { text: `Take ${l} from the left, add 1`, why: l <= r ? 'This is not a wrong-order pair.' : `${r} is smaller and must come first.` }
              ]
            },
            vars: { left, right, total },
            active: [left, right],
            special: {},
            pseudoLine: 8,
            cppLine: 8
          };
        };

        function mergeAndCount(low, mid, high) {
          const temp = [];
          let left = low;
          let right = mid + 1;
          let cnt = 0;

          steps.push({
            items: snap(),
            say: `Merge the sorted halves, positions ${low} to ${mid} and ${mid + 1} to ${high}, counting pairs across them.`,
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
            const look = asked < 3 ? (asked++, mergeAsk(left, right, mid)) : null;
            if (arr[left].val <= arr[right].val) {
              temp.push(arr[left]);
              steps.push({
                items: snap(),
                say: `${arr[left].val} is not bigger than ${arr[right].val}. Take it from the left and add nothing.`,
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
              if (look) Object.assign(steps[steps.length - 1], look);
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
                say: `${arr[right].val} is smaller than every left item still waiting (${add}). Add ${add}: total = ${total}.`,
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
              if (look) Object.assign(steps[steps.length - 1], look);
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
            say: `Positions ${low} to ${high} are now sorted. Pairs found across: ${cnt}. Total so far: ${total}.`,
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
          say: `The list is sorted and every pair has been counted. Wrong-order pairs: ${ans}.`,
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
    'Using `<` instead of `<=` in the merge, so equal values are counted as out of order.',
    'Adding $1$ instead of `mid - left + 1`, which misses the other bigger numbers still waiting on the left.',
    'Keeping the count in a 32-bit `int`. Once $n$ is above $65536$, the largest possible count no longer fits.'
  ],
  quiz: [
    {
      q: 'How many wrong-order pairs are in `[2, 2, 2]`?',
      choices: [
        { text: '$0$', why: 'A pair counts only when the earlier number is strictly bigger.', right: true },
        { text: '$3$', why: 'Equal numbers are not in the wrong order.' },
        { text: '$2$', why: 'An earlier number is never bigger than a later one here.' }
      ]
    },
    {
      q: 'How many wrong-order pairs are in `[3, 1, 2]`?',
      choices: [
        { text: '$2$', why: '$3$ is ahead of both $1$ and $2$.', right: true },
        { text: '$1$', why: 'The $3$ is bigger than two later numbers, not one.' },
        { text: '$3$', why: '$1$ and $2$ are already in order.' }
      ]
    },
    {
      q: 'While merging, the left half has `[4, 6, 8]` left after you already took one value, and you are comparing $6$ with $5$ from the right. How much is added?',
      choices: [
        { text: '$3$', why: '$4$ has already been placed, so it is not waiting any more.' },
        { text: '$2$', why: 'Both $6$ and $8$ are bigger than $5$.', right: true },
        { text: '$1$', why: '$8$ is bigger than $5$ too.' }
      ]
    }
  ],
  history: 'Counting the pairs that two rankings order differently sits at the heart of Kendall\'s tau, a measure of how much the rankings agree. The statistician Maurice Kendall published it in 1938.',
  cost: {
    time: '$O(n \\log n)$',
    timeExplain: '$n$ is the number of items. The list is halved about $\\log_2 n$ times, and each level of merging handles all $n$ items once.',
    space: '$O(n)$',
    spaceExplain: 'Merging uses a spare list of up to $n$ items, and the recursion uses a little stack.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/count-inversions',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sorting/count-inversions-in-an-array-using-merge-sort'
  }
};
