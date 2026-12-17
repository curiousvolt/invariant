import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'reverse-pairs',
  topic: 'arrays',
  title: 'Reverse Pairs',
  summary: 'Count the pairs where an earlier number, at position $i$, is more than twice a later number, at position $j$.',
  defaultNumbers: [6, 4, 1, 2, 7],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 2);
    if (Math.random() < 0.2) {
      return Array.from({ length: n }, () => -(1 + Math.floor(Math.random() * 7)));
    }
    const nums = Array.from({ length: n }, () => Math.floor(Math.random() * 17) - 5);
    if (Math.random() < 0.15) return nums.sort((a, b) => a - b);
    return nums;
  },
  expected(input) {
    let count = 0;
    for (let i = 0; i < input.length; i++) {
      for (let j = i + 1; j < input.length; j++) {
        if (input[i] > 2 * input[j]) count++;
      }
    }
    return count;
  },
  art: {
    // Shows: two sorted halves where pointer right advances monotonically once per left element
    why:
      box(16, 26, 28, 26, 'sage') +
      box(48, 26, 28, 26, 'sage') +
      box(80, 26, 28, 26, 'sage') +
      label(30, 43, '4') +
      label(62, 43, '6') +
      label(94, 43, '9') +
      box(126, 26, 28, 26, 'blue') +
      box(158, 26, 28, 26, 'blue') +
      box(190, 26, 28, 26, 'sand') +
      label(140, 43, '1') +
      label(172, 43, '2') +
      label(204, 43, '5') +
      L('M62 56C62 80 140 80 140 56M62 56C62 84 172 84 172 56') +
      label(110, 102, '6 > 2*1 and 6 > 2*2') +
      label(110, 118, 'right pointer only moves forward'),
    // Shows: two separate passes over sorted halves: first count pairs, then merge into sorted order
    story:
      box(22, 20, 76, 28, 'clay') +
      box(122, 20, 76, 28, 'sage') +
      label(60, 38, '1. count > 2x') +
      label(160, 38, '2. merge sort') +
      L('M98 34H122') +
      L('M116 29L122 34L116 39') +
      travel('M98 34H122', 'sage', '2.4s') +
      box(22, 68, 176, 26, 'blue') +
      label(110, 85, 'both halves stay linear O(n)') +
      label(110, 114, 'decouple counting from merging'),
    // Shows: two equal negative numbers [-5, -5] with a question mark asking if they form a reverse pair
    guess:
      box(44, 34, 52, 32, 'clay') +
      box(124, 34, 52, 32, 'clay') +
      label(70, 54, '-5') +
      label(150, 54, '-5') +
      L('M96 50H124', 'stroke-dasharray="3 3"') +
      label(110, 88, 'is -5 > 2 * (-5)?') +
      label(110, 110, 'count for [-5, -5] = ?')
  },
  cppTest: [
    '#include <climits>',
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    long long cnt = 0;',
    '    int n = static_cast<int>(a.size());',
    '    for (int i = 0; i < n; ++i) {',
    '      for (int j = i + 1; j < n; ++j) {',
    '        if (static_cast<long long>(a[i]) > 2LL * a[j]) ++cnt;',
    '      }',
    '    }',
    '    return cnt;',
    '  };',
    '  vector<vector<int>> fixed = {',
    '    {},',
    '    {5},',
    '    {1, 2, 3, 4},',
    '    {6, 4, 1, 2, 7},',
    '    {2, 4, 3, 5, 1},',
    '    {-5, -5},',
    '    {-5, -2, -10, 0},',
    '    {INT_MAX, INT_MAX, INT_MIN, 0}',
    '  };',
    '  for (const auto& a : fixed) {',
    '    if (reversePairs(a) != ref(a)) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    int n = rand() % 35;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = rand() % 41 - 20;',
    '    if (reversePairs(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Counting pairs across two sorted halves, before joining them, works for many "bigger than" rules.',
    uses: [
      {
        title: 'Sharp drops',
        detail: 'In a list of readings over time, count the pairs where a later reading is under half of an earlier one.'
      },
      {
        title: 'Other rules',
        detail: 'The same method handles "bigger than three times", or "bigger by more than $10$".'
      }
    ]
  },
  story: {
    title: 'Why counting gets its own pass',
    text: 'When the rule is just "bigger than", the merge already makes that comparison, so counting comes free. With "more than twice", it does not: $3$ is bigger than $2$, so the merge takes the $2$ first, yet $3$ is not more than twice $2$. So the pairs are counted in a separate sweep, just before merging.'
  },
  guessFirst: {
    question: 'The rule is: count a pair when the earlier number is more than twice the later one. Your two bank balances are $-5$ and then $-5$. Does this pair count?',
    choices: [
      'Yes, because twice $-5$ is $-10$',
      [
        'No, equal numbers can never count',
        'That is true for positive numbers, but doubling a negative makes it smaller.'
      ],
      [
        'It counts twice, once each way',
        'The order is fixed: earlier first, later second.'
      ]
    ],
    correctIndex: 0,
    explanation: 'Doubling a negative number moves it further below zero: $2 \\times (-5) = -10$, and $-5$ is more than $-10$. Equal numbers such as $5$ and $5$ do not count.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'brute',
      name: 'Check every pair',
      wasteful: null,
      idea: 'Look at every pair with the first position $i$ before the second position $j$, and count those where `nums[i]` is more than twice `nums[j]`.',
      hasCallStack: false,
      pseudo: [
        'count = 0',
        'for i from 0 to n - 2:',
        '  for j from i + 1 to n - 1:',
        '    if nums[i] > 2 * nums[j]:',
        '      count = count + 1',
        'return count'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'long long reversePairs(vector<int> nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    long long count = 0;',
        '    for (int i = 0; i < n - 1; ++i) {',
        '        for (int j = i + 1; j < n; ++j) {',
        '            if (static_cast<long long>(nums[i]) > 2LL * nums[j]) {',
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
          question: 'You want every case where an earlier price was more than double a later one. What can never miss one?',
          answer: 'Compare every earlier price with every later one.',
          choices: [
            { text: 'Compare every earlier one with every later one', why: 'Every pair gets checked.', right: true },
            { text: 'Compare each price with the next one only', why: 'The drop may happen much later.' },
            { text: 'Compare the highest price with the lowest', why: 'That finds one pair, and the order may be wrong.' }
          ],
          code: [
            'check every pair (i, j) with i < j and count when nums[i] > 2 * nums[j]'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (nested loops)',
          question: 'How do you list each pair once?',
          answer: 'For each $i$, let $j$ run over all the later positions.',
          choices: [
            { text: 'For each $i$, every $j$ before it', why: 'Then $i$ would be the later one.' },
            { text: 'For each $i$, every $j$ after it', why: 'Earlier first, each pair once.', right: true },
            { text: 'For each $i$, every $j$ including $i$', why: 'A number is not a pair with itself.' }
          ],
          code: [
            'for i from 0 to n - 2:',
            '  for j from i + 1 to n - 1:',
            '    test if nums[i] > 2 * nums[j]'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The earlier number is $7$ and the later one is $3$. What happens?',
          answer: '$7$ is more than $6$, so the count goes up by $1$.',
          choices: [
            { text: 'Add one', why: '$7 > 2 \\times 3$.', right: true },
            { text: 'Nothing, $7$ is not three times $3$', why: 'The rule is twice.' },
            { text: 'Add $2$, since $7$ is over twice $3$', why: 'Each pair counts once.' }
          ],
          code: [
            'for i from 0 to n - 2:',
            '  for j from i + 1 to n - 1:',
            '    if nums[i] > 2 * nums[j]:',
            '      count = count + 1'
          ],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you keep while looping?',
          answer: 'One counter, `count`, starting at $0$.',
          choices: [
            { text: 'One running count', why: 'Only the total is asked for.', right: true },
            { text: 'The doubled list', why: 'Doubling when you compare is enough.' },
            { text: 'The pairs found so far', why: 'The pairs themselves are not needed.' }
          ],
          code: [
            'count = 0',
            'for i from 0 to n - 2:',
            '  for j from i + 1 to n - 1:',
            '    if nums[i] > 2 * nums[j]:',
            '      count = count + 1'
          ],
          added: [0]
        },
        {
          label: '5. The decision (overflow-safe comparison)',
          question: '`nums[j]` is about two billion. What can go wrong with `2 * nums[j]` in C++?',
          answer: 'It overflows a 32-bit `int`, so the comparison is done in `long long`.',
          choices: [
            { text: 'Nothing, C++ widens it by itself', why: 'An `int` times an `int` stays an `int`.' },
            { text: 'The result no longer fits in an `int`', why: 'An `int` stops at about $2.1$ billion.', right: true },
            { text: 'It becomes a decimal number', why: 'Multiplying whole numbers gives a whole number.' }
          ],
          code: [
            'count = 0',
            'for i from 0 to n - 2:',
            '  for j from i + 1 to n - 1:',
            '    if nums[i] > 2 * nums[j]:',
            '      count = count + 1'
          ],
          added: [3]
        },
        {
          label: '6. The edges (tiny arrays & negatives)',
          question: 'The list has one item. What is returned?',
          answer: '$0$, since there is no pair. Negative numbers need no special code.',
          choices: [
            { text: '$0$', why: 'The loops never run.', right: true },
            { text: '$1$, the item paired with itself', why: 'The two positions must be different.' },
            { text: 'An error', why: 'An empty loop is fine.' }
          ],
          code: [
            'count = 0',
            'for i from 0 to n - 2:',
            '  for j from i + 1 to n - 1:',
            '    if nums[i] > 2 * nums[j]:',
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
          say: 'Start with count = 0. For every pair, ask: is the earlier number more than twice the later one?',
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
            const ok = arr[i].val > 2 * arr[j].val;
            const look = asked < 3 ? (asked++, {
              say: `The earlier number is ${arr[i].val} and the later one is ${arr[j].val}.`,
              ask: {
                q: `Earlier: ${arr[i].val}. Later: ${arr[j].val}. Does this pair count?`,
                choices: [
                  { text: 'Count it', why: ok ? `${arr[i].val} is more than ${2 * arr[j].val}, twice the later one.` : `${arr[i].val} is not more than ${2 * arr[j].val}.`, right: ok },
                  { text: 'Do not count it', why: ok ? `${arr[i].val} is more than ${2 * arr[j].val}.` : `${arr[i].val} is not more than ${2 * arr[j].val}.`, right: !ok },
                  { text: 'Count it twice', why: 'A pair is counted once at most.' }
                ]
              },
              vars: { i, j, count },
              active: [],
              pseudoLine: 3,
              cppLine: 8
            }) : null;
            if (ok) count++;
            steps.push({
              items: snap(),
              say: ok
                ? `${arr[i].val} is more than ${2 * arr[j].val}. count = ${count}.`
                : `${arr[i].val} is not more than ${2 * arr[j].val}.`,
              vars: { i, j, count },
              pseudoLine: ok ? [3, 4] : 3,
              cppLine: ok ? [8, 9] : 8,
              active: ok ? [i, j] : [],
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
          say: `Every pair has been checked. Pairs that count: ${count}.`,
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
      name: 'Count, then merge',
      wasteful: 'Checking every pair ignores that sorted halves would let one finger do the work of many comparisons.',
      idea: 'Sort and count each half. Before merging, walk `left` along the left half while a finger `right` moves forward along the right half, counting the right numbers that are less than half of `a[left]`.',
      hasCallStack: true,
      vizMode: 'merge',
      pseudo: [
        'procedure sortAndCount(a, low, high):',
        '  if low >= high: return 0',
        '  mid = floor((low + high) / 2)',
        '  cnt = sortAndCount(a, low, mid) + sortAndCount(a, mid + 1, high)',
        '  cnt = cnt + countCrossPairs(a, low, mid, high)',
        '  merge(a, low, mid, high)',
        '  return cnt',
        'procedure countCrossPairs(a, low, mid, high):',
        '  right = mid + 1, cnt = 0',
        '  for left from low to mid:',
        '    while right <= high and a[left] > 2 * a[right]:',
        '      right = right + 1',
        '    cnt = cnt + (right - (mid + 1))',
        '  return cnt'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'long long countCrossPairs(const vector<int>& a, int low, int mid, int high) {',
        '    int right = mid + 1;',
        '    long long cnt = 0;',
        '    for (int left = low; left <= mid; ++left) {',
        '        while (right <= high && static_cast<long long>(a[left]) > 2LL * a[right]) {',
        '            ++right;',
        '        }',
        '        cnt += (right - (mid + 1));',
        '    }',
        '    return cnt;',
        '}',
        '',
        'void mergeHalves(vector<int>& a, int low, int mid, int high) {',
        '    vector<int> temp;',
        '    int l = low, r = mid + 1;',
        '    while (l <= mid && r <= high) {',
        '        if (a[l] <= a[r]) temp.push_back(a[l++]);',
        '        else temp.push_back(a[r++]);',
        '    }',
        '    while (l <= mid) temp.push_back(a[l++]);',
        '    while (r <= high) temp.push_back(a[r++]);',
        '    for (int i = low; i <= high; ++i) a[i] = temp[i - low];',
        '}',
        '',
        'long long sortAndCount(vector<int>& a, int low, int high) {',
        '    if (low >= high) return 0;',
        '    int mid = low + (high - low) / 2;',
        '    long long cnt = sortAndCount(a, low, mid);',
        '    cnt += sortAndCount(a, mid + 1, high);',
        '    cnt += countCrossPairs(a, low, mid, high);',
        '    mergeHalves(a, low, mid, high);',
        '    return cnt;',
        '}',
        '',
        'long long reversePairs(vector<int> nums) {',
        '    return sortAndCount(nums, 0, static_cast<int>(nums.size()) - 1);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Left half is `[4, 6, 9]`, right half is `[1, 2, 5]`. $4$ beats the $1$ by the twice rule. What about $6$ and $9$?',
          answer: 'They are bigger than $4$, so they beat it too. The finger never needs to go back.',
          choices: [
            { text: 'They beat the $1$ as well', why: 'So `right` only moves forward.', right: true },
            { text: 'Each must start again from $1$', why: 'What a smaller number beats, a bigger one beats too.' },
            { text: 'They can only beat bigger right numbers', why: 'They still beat every small one $4$ beat.' }
          ],
          code: [
            'sort each half, sweep right forward once per left to count > 2x pairs, then merge'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (divide, count, merge)',
          question: 'In what order do you count across and merge?',
          answer: 'Count first, while the two halves are still apart. Then merge.',
          choices: [
            { text: 'Count first, then merge', why: 'Counting needs to know which side each number is on.', right: true },
            { text: 'Merge first, then count', why: 'After merging you no longer know which half a number came from.' },
            { text: 'Merge and count in one pass', why: 'The merge order and the twice rule move at different speeds.' }
          ],
          code: [
            'procedure sortAndCount(a, low, high):',
            '  mid = floor((low + high) / 2)',
            '  cnt = sortAndCount(a, low, mid) + sortAndCount(a, mid + 1, high)',
            '  cnt = cnt + countCrossPairs(a, low, mid, high)',
            '  merge(a, low, mid, high)',
            '  return cnt'
          ],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'For one `left`, how far does `right` go?',
          answer: 'It steps on while `right <= high` and `a[left]` is more than twice `a[right]`.',
          choices: [
            { text: 'Just one step', why: 'Several right numbers may pass for the same `left`.' },
            { text: 'Until the rule first fails', why: 'Later right numbers are even bigger, so they fail too.', right: true },
            { text: 'All the way to `high`', why: 'Only numbers that pass the rule may be counted.' }
          ],
          code: [
            'procedure countCrossPairs(a, low, mid, high):',
            '  for left from low to mid:',
            '    while right <= high and a[left] > 2 * a[right]:',
            '      right = right + 1',
            '    cnt = cnt + (right - (mid + 1))'
          ],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Where is `right = mid + 1` set?',
          answer: 'Once, before the loop over `left`. It then moves only forward.',
          choices: [
            { text: 'Once, before the loop', why: 'The whole sweep then takes one pass.', right: true },
            { text: 'Inside the loop, for every `left`', why: 'It would walk the same numbers again and again.' },
            { text: 'At `low`, before the loop', why: '`low` is in the left half.' }
          ],
          code: [
            'procedure countCrossPairs(a, low, mid, high):',
            '  right = mid + 1, cnt = 0',
            '  for left from low to mid:',
            '    while right <= high and a[left] > 2 * a[right]:',
            '      right = right + 1',
            '    cnt = cnt + (right - (mid + 1))',
            '  return cnt'
          ],
          added: [1, 6]
        },
        {
          label: '5. The decision (exact count formula & 64-bit check)',
          question: '`mid` is $2$ and `right` stopped at $5$. How many pairs does this `left` add?',
          answer: '`right - (mid + 1)`, here $5 - 3 = 2$: the items at positions $3$ and $4$.',
          choices: [
            { text: '$2$', why: 'Positions $3$ and $4$ passed the rule.', right: true },
            { text: '$3$', why: 'Position $5$ is where the rule failed.' },
            { text: '$5$', why: 'That is a position, not a count.' }
          ],
          code: [
            'procedure countCrossPairs(a, low, mid, high):',
            '  right = mid + 1, cnt = 0',
            '  for left from low to mid:',
            '    while right <= high and a[left] > 2 * a[right]:',
            '      right = right + 1',
            '    cnt = cnt + (right - (mid + 1))',
            '  return cnt'
          ],
          added: [3, 5]
        },
        {
          label: '6. The edges (base case & negative numbers)',
          question: 'Do negative numbers break the finger that only moves forward?',
          answer: 'No. Doubling keeps the order, so bigger left numbers still beat everything smaller ones did. Splitting stops at one item.',
          choices: [
            { text: 'Only if the halves hold both signs', why: 'The order is kept for any mix of signs.' },
            { text: 'No, the order is kept', why: 'Multiplying by a positive number never reorders.', right: true },
            { text: 'Yes, doubling a negative flips the order', why: '$-6 < -4$ stays true after doubling both.' }
          ],
          code: [
            'procedure sortAndCount(a, low, high):',
            '  if low >= high: return 0',
            '  mid = floor((low + high) / 2)',
            '  cnt = sortAndCount(a, low, mid) + sortAndCount(a, mid + 1, high)',
            '  cnt = cnt + countCrossPairs(a, low, mid, high)',
            '  merge(a, low, mid, high)',
            '  return cnt',
            'procedure countCrossPairs(a, low, mid, high):',
            '  right = mid + 1, cnt = 0',
            '  for left from low to mid:',
            '    while right <= high and a[left] > 2 * a[right]:',
            '      right = right + 1',
            '    cnt = cnt + (right - (mid + 1))',
            '  return cnt'
          ],
          added: [0, 1, 2, 3, 4, 5, 6]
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
            cppLine: 28,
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

        function countCrossPairs(low, mid, high) {
          let right = mid + 1;
          let cnt = 0;
          for (let left = low; left <= mid; left++) {
            while (right <= high && arr[left].val > 2 * arr[right].val) {
              right++;
            }
            const add = right - (mid + 1);
            cnt += add;
            total += add;
            const v = arr[left].val;
            const half = arr.slice(mid + 1, high + 1).map((it) => it.val);
            const look = asked < 3 ? (asked++, {
              say: `Take ${v} from the left half. The right half is [${half.join(', ')}].`,
              ask: {
                q: `The left number is ${v} and the right half is [${half.join(', ')}]. How many pairs does ${v} make?`,
                choices: [add, add + 1, add > 0 ? add - 1 : add + 2].sort((a, b) => a - b).map((c) => ({
                  text: String(c),
                  why: c === add ? `That many right numbers, doubled, are still below ${v}.` : `Double each right number and count those below ${v}.`,
                  right: c === add
                }))
              },
              vars: { left },
              active: [left],
              compare: [left],
              special: {},
              pointers: { left },
              pseudoLine: 9,
              cppLine: 6
            }) : null;
            const hitIdx = [];
            for (let k = mid + 1; k < right; k++) hitIdx.push(k);
            steps.push({
              items: snap(),
              say: add > 0
                ? `${arr[left].val} is more than twice ${add} item(s), positions ${mid + 1} to ${right - 1}. total = ${total}.`
                : `${arr[left].val} is not more than twice any item in the right half.`,
              vars: { left, right, added: add, total },
              pseudoLine: add > 0 ? [10, 12] : 12,
              cppLine: add > 0 ? [7, 10] : 10,
              active: [left, ...hitIdx],
              compare: right <= high ? [left, right] : [left],
              swapping: [],
              sorted: [],
              special: add > 0 ? { [left]: `+${add}` } : {},
              pointers: right <= high ? { left, right } : { left },
              range: [low, high],
              split: mid,
              callStack: [...stack]
            });
            if (look) Object.assign(steps[steps.length - 1], look);
          }
          return cnt;
        }

        function mergeHalves(low, mid, high) {
          const temp = [];
          let l = low;
          let r = mid + 1;
          while (l <= mid && r <= high) {
            if (arr[l].val <= arr[r].val) temp.push(arr[l++]);
            else temp.push(arr[r++]);
          }
          while (l <= mid) temp.push(arr[l++]);
          while (r <= high) temp.push(arr[r++]);
          for (let i = low; i <= high; i++) arr[i] = temp[i - low];

          const mergedIdx = [];
          for (let i = low; i <= high; i++) mergedIdx.push(i);
          steps.push({
            items: snap(),
            say: `Positions ${low} to ${high} are now merged and sorted. Pairs so far: ${total}.`,
            vars: { low, high, total },
            pseudoLine: 5,
            cppLine: 24,
            active: mergedIdx,
            compare: [],
            swapping: [],
            sorted: [],
            special: {},
            range: [low, high],
            callStack: [...stack]
          });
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
          cnt += countCrossPairs(low, mid, high);
          mergeHalves(low, mid, high);
          stack.pop();
          return cnt;
        }

        const ans = sortAndCount(0, n - 1);
        steps.push({
          items: snap(),
          say: `Done. Pairs that count: ${ans}.`,
          vars: { total: ans },
          pseudoLine: 6,
          cppLine: 34,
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
    'Doing `2 * a[right]` in a 32-bit `int`, which overflows for values beyond about one billion either way. Use `2LL * a[right]`.',
    'Setting `right = mid + 1` again inside the loop over `left`, which makes each merge level slow.',
    'Counting inside the merge itself. The merge compares plain values, so it gets the twice rule wrong.'
  ],
  quiz: [
    {
      q: 'How many pairs count in `[5, 2]`?',
      choices: [
        { text: '$1$', why: '$5$ is more than $2 \\times 2 = 4$.', right: true },
        { text: '$0$, since $5$ is not twice $2$', why: 'The rule is more than twice, and $5$ is more than $4$.' },
        { text: '$2$', why: 'There is only one pair in a list of two.' }
      ]
    },
    {
      q: 'How many pairs count in `[4, 2]`?',
      choices: [
        { text: '$2$', why: 'A list of two holds one pair.' },
        { text: '$0$', why: '$4$ is not more than $4$.', right: true },
        { text: '$1$, because $4$ is twice $2$', why: 'Exactly twice is not more than twice.' }
      ]
    },
    {
      q: 'How many pairs count in `[-3, -3]`?',
      choices: [
        { text: '$1$', why: '$-3$ is more than $2 \\times (-3) = -6$.', right: true },
        { text: '$0$', why: 'Twice a negative number is smaller than the number.' },
        { text: '$2$', why: 'Only the earlier-then-later order is counted.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log n)$',
    timeExplain: '$n$ is the number of items. There are about $\\log_2 n$ levels, and each does one linear count and one linear merge.',
    space: '$O(n)$',
    spaceExplain: 'Merging uses a spare list of up to $n$ items, and the recursion uses a little stack.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/reverse-pairs',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sorting/count-reverse-pairs'
  }
};
