import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'merge-two-sorted-arrays-without-extra-space',
  topic: 'arrays',
  title: 'Merge two sorted arrays without extra space',
  summary: 'Merge two sorted arrays `a` (length $m$) and `b` (length $n$) in-place so that `a` holds the $m$ smallest elements in sorted order and `b` holds the $n$ largest elements in sorted order.',
  defaultInput: { a: [1, 4, 8, 10], b: [2, 3, 9] },
  makeInput() {
    const makeSorted = (len) => {
      const arr = [];
      let cur = Math.floor(Math.random() * 5) - 2;
      for (let i = 0; i < len; i++) {
        arr.push(cur);
        cur += Math.floor(Math.random() * 4);
      }
      return arr;
    };
    const m = 3 + Math.floor(Math.random() * 2);
    const n = 2 + Math.floor(Math.random() * 2);
    return { a: makeSorted(m), b: makeSorted(n) };
  },
  expected(input) {
    const all = [...input.a, ...input.b].sort((x, y) => x - y);
    return {
      a: all.slice(0, input.a.length),
      b: all.slice(input.a.length)
    };
  },
  art: {
    // Shows: two sorted arrays a and b swapping their boundary outliers (8,10 <-> 2,3) across the wall
    why:
      box(14, 38, 26, 26, 'blue') +
      box(44, 38, 26, 26, 'blue') +
      box(74, 38, 26, 26, 'clay') +
      label(27, 55, '1') +
      label(57, 55, '4') +
      label(87, 55, '10') +
      L('M110 24V76', 'stroke-dasharray="3 3"') +
      box(120, 38, 26, 26, 'sage') +
      box(150, 38, 26, 26, 'blue') +
      box(180, 38, 26, 26, 'blue') +
      label(133, 55, '2') +
      label(163, 55, '3') +
      label(193, 55, '9') +
      L('M87 34Q110 12 133 34') +
      travel('M87 34Q110 12 133 34', 'clay', '2.6s') +
      label(110, 94, 'evict big from a, pull small from b') +
      label(110, 114, 'O(1) extra space'),
    // Shows: shrinking gap arches (gap 4 -> gap 2 -> gap 1) jumping across the virtual combined array
    story:
      box(18, 56, 26, 24, 'blue') +
      box(50, 56, 26, 24, 'blue') +
      box(82, 56, 26, 24, 'blue') +
      box(114, 56, 26, 24, 'sage') +
      box(146, 56, 26, 24, 'sage') +
      box(178, 56, 26, 24, 'sage') +
      L('M31 54Q95 14 159 54') +
      L('M63 54Q95 28 127 54', 'stroke-dasharray="3 3"') +
      travel('M31 54Q95 14 159 54', 'clay', '3.0s') +
      label(110, 16, 'gap = ceil(gap / 2)') +
      label(110, 102, 'compare across shrinking gaps'),
    // Shows: the boundary between a[m-1] and b[0] when a[left] <= b[right], asking if scanning further is needed
    guess:
      box(20, 40, 36, 28, 'blue') +
      box(62, 40, 36, 28, 'blue') +
      L('M110 28V80', 'stroke-dasharray="3 3"') +
      box(122, 40, 36, 28, 'sage') +
      box(164, 40, 36, 28, 'sage') +
      label(38, 58, '1') +
      label(80, 58, '4') +
      label(140, 58, '5') +
      label(182, 58, '9') +
      dot(80, 36, 'clay', 3.5) +
      dot(140, 36, 'clay', 3.5) +
      label(110, 98, 'a[left] <= b[right]') +
      label(110, 116, 'can any earlier pair swap?')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  auto check = [](vector<int> a, vector<int> b) {',
    '    vector<int> all = a;',
    '    all.insert(all.end(), b.begin(), b.end());',
    '    sort(all.begin(), all.end());',
    '    int m = static_cast<int>(a.size());',
    '    vector<int> wantA(all.begin(), all.begin() + m);',
    '    vector<int> wantB(all.begin() + m, all.end());',
    '    mergeArrays(a, b);',
    '    return a == wantA && b == wantB;',
    '  };',
    '  vector<pair<vector<int>, vector<int>>> fixed = {',
    '    {{}, {}},',
    '    {{1, 2, 3}, {}},',
    '    {{}, {4, 5}},',
    '    {{1, 4, 8, 10}, {2, 3, 9}},',
    '    {{1, 2, 3}, {4, 5, 6}},',
    '    {{5, 6, 7}, {1, 2, 3}},',
    '    {{-5, -1, 2, 2}, {-3, 2, 4}}',
    '  };',
    '  for (const auto& [a, b] : fixed) {',
    '    if (!check(a, b)) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    vector<int> a(rand() % 20), b(rand() % 20);',
    '    for (int& x : a) x = rand() % 30 - 10;',
    '    for (int& x : b) x = rand() % 30 - 10;',
    '    sort(a.begin(), a.end());',
    '    sort(b.begin(), b.end());',
    '    if (!check(a, b)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Rebalancing two sorted arrays in $O(1)$ extra memory shows two powerful patterns: separating the two halves before sorting, and shrinking-gap swaps across a virtual array.',
    uses: [
      {
        title: 'Memory-constrained in-place merging',
        detail: 'Embedded systems and fixed-size buffers often need to rebalance two sorted blocks without allocating a third buffer.'
      },
      {
        title: 'Shell-sort gap mechanics',
        detail: 'Comparing elements at halving gaps `ceil(gap / 2)` moves far-out-of-place items rapidly across array boundaries in $O(1)$ memory.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'When you are allowed extra memory, a standard two-pointer merge finishes in $O(m + n)$ time. Removing that buffer forces a different question: how do you ensure the $m$ smallest elements land in `a` and the $n$ largest land in `b`? One answer compares `a`\'s largest against `b`\'s smallest, swaps out-of-place pairs, and sorts each half. A second answer borrows the gap schedule from Shell sort — comparing pairs separated by `ceil(gap / 2)` across `a` and `b` treated as one continuous array.'
  },
  guessFirst: {
    question: 'In the swap-and-sort approach, `left` starts at `m - 1` (end of `a`) and `right` starts at `0` (start of `b`). The moment you see `a[left] <= b[right]`, why can you stop immediately?',
    choices: [
      'Because `a` and `b` are sorted: every remaining item in `a` is $\\le a[\\text{left}] \\le b[\\text{right}] \\le$ every remaining item in `b`',
      'Because `left` and `right` have met at the middle',
      'You cannot stop — you still need to check the rest of `a` and `b`'
    ],
    correctIndex: 0,
    explanation: 'Since `a` is sorted ascending, everything to the left of `left` is even smaller than `a[left]`. Since `b` is sorted ascending, everything to the right of `right` is even larger than `b[right]`. So no remaining pair can violate `a[i] <= b[j]`.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'extra-buffer',
      name: 'Merge with buffer',
      wasteful: null,
      idea: 'Use a standard two-pointer merge into a temporary array `temp` of size $m + n$, then copy the first $m$ items back into `a` and the last $n$ items back into `b`.',
      hasCallStack: false,
      pseudo: [
        'i = 0, j = 0, temp = []',
        'while i < m and j < n:',
        '  if a[i] <= b[j]: append a[i] to temp; i = i + 1',
        '  else: append b[j] to temp; j = j + 1',
        'append leftovers from a[i..m-1] and b[j..n-1] to temp',
        'copy temp[0..m-1] into a',
        'copy temp[m..m+n-1] into b'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'void mergeArrays(vector<int>& a, vector<int>& b) {',
        '    int m = static_cast<int>(a.size());',
        '    int n = static_cast<int>(b.size());',
        '    vector<int> temp;',
        '    temp.reserve(m + n);',
        '    int i = 0, j = 0;',
        '    while (i < m && j < n) {',
        '        if (a[i] <= b[j]) temp.push_back(a[i++]);',
        '        else temp.push_back(b[j++]);',
        '    }',
        '    while (i < m) temp.push_back(a[i++]);',
        '    while (j < n) temp.push_back(b[j++]);',
        '    for (int k = 0; k < m; ++k) a[k] = temp[k];',
        '    for (int k = 0; k < n; ++k) b[k] = temp[m + k];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'If extra memory were allowed, how would we merge `a` and `b` in linear time?',
          answer: 'Zip `a` and `b` into a temporary sorted array with two pointers, then deal the first $m$ items back to `a` and the rest to `b`.',
          code: [
            'merge a and b into temp with two pointers, then copy back into a and b'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (two-pointer loop)',
          question: 'How long does the main merge loop run?',
          answer: 'While both `i < m` and `j < n`, picking the smaller of `a[i]` and `b[j]` on each step.',
          code: [
            'while i < m and j < n:',
            '  append the smaller of a[i], b[j] to temp and advance its pointer',
            'append leftovers and copy temp back'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Which pointer advances when `a[i] <= b[j]` vs `a[i] > b[j]`?',
          answer: 'If `a[i] <= b[j]`, append `a[i]` and increment `i`; otherwise append `b[j]` and increment `j`.',
          code: [
            'while i < m and j < n:',
            '  if a[i] <= b[j]: append a[i] to temp; i = i + 1',
            '  else: append b[j] to temp; j = j + 1',
            'append leftovers from a[i..m-1] and b[j..n-1] to temp'
          ],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What pointers and buffer do we initialize before the loop?',
          answer: 'Start `i = 0`, `j = 0`, and an empty buffer `temp = []`.',
          code: [
            'i = 0, j = 0, temp = []',
            'while i < m and j < n:',
            '  if a[i] <= b[j]: append a[i] to temp; i = i + 1',
            '  else: append b[j] to temp; j = j + 1',
            'append leftovers from a[i..m-1] and b[j..n-1] to temp'
          ],
          added: [0]
        },
        {
          label: '5. The decision (splitting temp back)',
          question: 'Which slice of `temp` belongs in `a` and which belongs in `b`?',
          answer: '`temp[0..m-1]` goes back into `a`, and `temp[m..m+n-1]` goes back into `b`.',
          code: [
            'i = 0, j = 0, temp = []',
            'while i < m and j < n:',
            '  if a[i] <= b[j]: append a[i] to temp; i = i + 1',
            '  else: append b[j] to temp; j = j + 1',
            'append leftovers from a[i..m-1] and b[j..n-1] to temp',
            'copy temp[0..m-1] into a',
            'copy temp[m..m+n-1] into b'
          ],
          added: [5, 6]
        },
        {
          label: '6. The edges (either array empty)',
          question: 'What happens if `a` or `b` is empty?',
          answer: 'The main `while` loop runs 0 times, the leftover loops copy the non-empty array into `temp`, and copying back leaves both arrays unchanged and sorted.',
          code: [
            'i = 0, j = 0, temp = []',
            'while i < m and j < n:',
            '  if a[i] <= b[j]: append a[i] to temp; i = i + 1',
            '  else: append b[j] to temp; j = j + 1',
            'append leftovers from a[i..m-1] and b[j..n-1] to temp',
            'copy temp[0..m-1] into a',
            'copy temp[m..m+n-1] into b'
          ],
          added: [4]
        }
      ],
      generateSteps(input) {
        const m = input.a.length;
        const n = input.b.length;
        const arr = [
          ...input.a.map((val, idx) => ({ id: `a-${idx}`, val })),
          ...input.b.map((val, idx) => ({ id: `b-${idx}`, val }))
        ];
        const temp = [];
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const snapTemp = () => temp.map((it) => ({ ...it }));
        const split = m > 0 && n > 0 ? m - 1 : undefined;

        steps.push({
          items: snap(),
          trays: [{ label: 'temp', items: [], active: [] }],
          say: `Start with a (size ${m}) on the left and b (size ${n}) on the right.`,
          vars: { m, n, i: 0, j: 0 },
          pseudoLine: 0,
          cppLine: 8,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          ...(split !== undefined ? { split } : {})
        });

        let i = 0;
        let j = 0;
        while (i < m && j < n) {
          const takeA = arr[i].val <= arr[m + j].val;
          if (takeA) {
            temp.push(arr[i]);
            steps.push({
              items: snap(),
              trays: [{ label: 'temp', items: snapTemp(), active: [temp.length - 1] }],
              say: `a[${i}] (${arr[i].val}) <= b[${j}] (${arr[m + j].val}) -> append ${arr[i].val} to temp.`,
              vars: { i, j },
              pseudoLine: 2,
              cppLine: 10,
              active: [i],
              compare: [i, m + j],
              swapping: [],
              sorted: [],
              special: {},
              pointers: { i, j: m + j },
              ...(split !== undefined ? { split } : {})
            });
            i++;
          } else {
            temp.push(arr[m + j]);
            steps.push({
              items: snap(),
              trays: [{ label: 'temp', items: snapTemp(), active: [temp.length - 1] }],
              say: `b[${j}] (${arr[m + j].val}) < a[${i}] (${arr[i].val}) -> append ${arr[m + j].val} to temp.`,
              vars: { i, j },
              pseudoLine: 3,
              cppLine: 11,
              active: [m + j],
              compare: [i, m + j],
              swapping: [],
              sorted: [],
              special: {},
              pointers: { i, j: m + j },
              ...(split !== undefined ? { split } : {})
            });
            j++;
          }
        }

        while (i < m) temp.push(arr[i++]);
        while (j < n) temp.push(arr[m + j++]);

        for (let k = 0; k < m + n; k++) arr[k] = temp[k];

        const resA = arr.slice(0, m).map((it) => it.val);
        const resB = arr.slice(m).map((it) => it.val);
        steps.push({
          items: snap(),
          trays: [{ label: 'temp', items: snapTemp(), active: [] }],
          say: `Copied temp back: a = [${resA.join(', ')}], b = [${resB.join(', ')}].`,
          vars: { m, n },
          pseudoLine: [5, 6],
          cppLine: [15, 16],
          active: [],
          compare: [],
          swapping: [],
          sorted: Array.from({ length: m + n }, (_, k) => k),
          special: {},
          ...(split !== undefined ? { split } : {}),
          result: { a: resA, b: resB }
        });

        return steps;
      }
    },
    {
      id: 'swap-and-sort',
      name: 'Swap across & sort',
      wasteful: 'The merge buffer uses $O(m + n)$ extra space, violating the in-place requirement.',
      idea: 'Walk `left` backward from the end of `a` and `right` forward from the start of `b`. Swap whenever `a[left] > b[right]`, stopping as soon as `a[left] <= b[right]`. Then sort `a` and `b` individually.',
      hasCallStack: false,
      pseudo: [
        'left = m - 1, right = 0',
        'while left >= 0 and right < n:',
        '  if a[left] > b[right]:',
        '    swap(a[left], b[right])',
        '    left = left - 1, right = right + 1',
        '  else:',
        '    break',
        'sort a in ascending order',
        'sort b in ascending order'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'void mergeArrays(vector<int>& a, vector<int>& b) {',
        '    int left = static_cast<int>(a.size()) - 1;',
        '    int right = 0;',
        '    int n = static_cast<int>(b.size());',
        '    while (left >= 0 && right < n) {',
        '        if (a[left] > b[right]) {',
        '            swap(a[left], b[right]);',
        '            --left;',
        '            ++right;',
        '        } else {',
        '            break;',
        '        }',
        '    }',
        '    sort(a.begin(), a.end());',
        '    sort(b.begin(), b.end());',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can we guarantee `a` holds the $m$ smallest elements and `b` holds the $n$ largest without extra space?',
          answer: 'Repeatedly swap the largest remaining item of `a` with the smallest remaining item of `b` while `a`\'s item is bigger, then sort both arrays.',
          code: [
            'swap biggest of a with smallest of b until a <= b, then sort a and b'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (inward two-pointer loop)',
          question: 'How do the two pointers move across `a` and `b`?',
          answer: '`left` walks backward from the end of `a`, while `right` walks forward from the start of `b`.',
          code: [
            'while left >= 0 and right < n:',
            '  compare a[left] and b[right]; swap or stop',
            'sort a and sort b'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What happens when `a[left] > b[right]`?',
          answer: 'Swap `a[left]` and `b[right]` so the smaller item enters `a` and the larger enters `b`, then step `left = left - 1` and `right = right + 1`.',
          code: [
            'while left >= 0 and right < n:',
            '  if a[left] > b[right]:',
            '    swap(a[left], b[right])',
            '    left = left - 1, right = right + 1',
            'sort a in ascending order',
            'sort b in ascending order'
          ],
          added: [1, 2, 3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Where do `left` and `right` start?',
          answer: '`left = m - 1` (the largest element of `a`) and `right = 0` (the smallest element of `b`).',
          code: [
            'left = m - 1, right = 0',
            'while left >= 0 and right < n:',
            '  if a[left] > b[right]:',
            '    swap(a[left], b[right])',
            '    left = left - 1, right = right + 1',
            'sort a in ascending order',
            'sort b in ascending order'
          ],
          added: [0]
        },
        {
          label: '5. The decision (early break)',
          question: 'Why can we `break` the instant `a[left] <= b[right]`?',
          answer: 'Because both arrays started sorted, every earlier element in `a` is $\\le a[\\text{left}]$ and every later element in `b` is $\\ge b[\\text{right}]$, so no further swaps are needed.',
          code: [
            'left = m - 1, right = 0',
            'while left >= 0 and right < n:',
            '  if a[left] > b[right]:',
            '    swap(a[left], b[right])',
            '    left = left - 1, right = right + 1',
            '  else:',
            '    break',
            'sort a in ascending order',
            'sort b in ascending order'
          ],
          added: [5, 6]
        },
        {
          label: '6. The edges (empty arrays & already partitioned)',
          question: 'What if `a` or `b` is empty, or all of `a` is already $\\le$ all of `b`?',
          answer: 'If `m == 0` (`left = -1`) or `n == 0`, the loop runs 0 times; if already partitioned, it breaks on the very first check. Sorting then keeps both arrays in order.',
          code: [
            'left = m - 1, right = 0',
            'while left >= 0 and right < n:',
            '  if a[left] > b[right]:',
            '    swap(a[left], b[right])',
            '    left = left - 1, right = right + 1',
            '  else:',
            '    break',
            'sort a in ascending order',
            'sort b in ascending order'
          ],
          added: [1, 7, 8]
        }
      ],
      generateSteps(input) {
        const m = input.a.length;
        const n = input.b.length;
        const arr = [
          ...input.a.map((val, idx) => ({ id: `a-${idx}`, val })),
          ...input.b.map((val, idx) => ({ id: `b-${idx}`, val }))
        ];
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const split = m > 0 && n > 0 ? m - 1 : undefined;

        let left = m - 1;
        let right = 0;

        steps.push({
          items: snap(),
          say: `Start left = ${left} (end of a) and right = 0 (start of b).`,
          vars: { m, n, left, right },
          pseudoLine: 0,
          cppLine: [5, 6],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          ...(split !== undefined ? { split } : {})
        });

        while (left >= 0 && right < n) {
          const rIdx = m + right;
          if (arr[left].val > arr[rIdx].val) {
            const tmp = arr[left];
            arr[left] = arr[rIdx];
            arr[rIdx] = tmp;
            steps.push({
              items: snap(),
              say: `a[${left}] (${arr[rIdx].val}) > b[${right}] (${arr[left].val}) -> swap across the boundary!`,
              vars: { left, right },
              pseudoLine: [2, 3, 4],
              cppLine: [9, 10, 11, 12],
              active: [],
              compare: [left, rIdx],
              swapping: [left, rIdx],
              sorted: [],
              special: {},
              pointers: { left, right: rIdx },
              ...(split !== undefined ? { split } : {})
            });
            left--;
            right++;
          } else {
            steps.push({
              items: snap(),
              say: `a[${left}] (${arr[left].val}) <= b[${right}] (${arr[rIdx].val}) -> partition complete, break!`,
              vars: { left, right },
              pseudoLine: [5, 6],
              cppLine: [13, 14],
              active: [left, rIdx],
              compare: [left, rIdx],
              swapping: [],
              sorted: [],
              special: {},
              pointers: { left, right: rIdx },
              ...(split !== undefined ? { split } : {})
            });
            break;
          }
        }

        const sortSlice = (start, end, name, pLine, cLine) => {
          for (let i = start; i < end; i++) {
            let minIdx = i;
            for (let j = i + 1; j <= end; j++) {
              if (arr[j].val < arr[minIdx].val) minIdx = j;
            }
            if (minIdx !== i) {
              const tmp = arr[i];
              arr[i] = arr[minIdx];
              arr[minIdx] = tmp;
              steps.push({
                items: snap(),
                say: `Sort ${name}: place ${arr[i].val} into position.`,
                vars: { m, n },
                pseudoLine: pLine,
                cppLine: cLine,
                active: [],
                compare: [],
                swapping: [i, minIdx],
                sorted: [],
                special: {},
                ...(split !== undefined ? { split } : {})
              });
            }
          }
        };

        sortSlice(0, m - 1, 'a', 7, 17);
        sortSlice(m, m + n - 1, 'b', 8, 18);

        const resA = arr.slice(0, m).map((it) => it.val);
        const resB = arr.slice(m).map((it) => it.val);
        steps.push({
          items: snap(),
          say: `Done in O(1) space! a = [${resA.join(', ')}], b = [${resB.join(', ')}].`,
          vars: { m, n },
          pseudoLine: [7, 8],
          cppLine: [17, 18],
          active: [],
          compare: [],
          swapping: [],
          sorted: Array.from({ length: m + n }, (_, k) => k),
          special: {},
          ...(split !== undefined ? { split } : {}),
          result: { a: resA, b: resB }
        });

        return steps;
      }
    },
    {
      id: 'gap-method',
      name: 'Gap method',
      wasteful: 'Sorting `a` and `b` afterward re-sorts elements that were already mostly ordered; the gap method restores order directly across the combined virtual array.',
      idea: 'Treat `a` followed by `b` as one virtual array of length $L = m + n$. Starting at `gap = ceil(L / 2)`, compare and swap pairs `(left, left + gap)` across the virtual array, halving `gap = ceil(gap / 2)` until `gap == 1` finishes.',
      hasCallStack: false,
      pseudo: [
        'len = m + n',
        'if len <= 1: return',
        'gap = ceil(len / 2)',
        'while gap > 0:',
        '  left = 0, right = gap',
        '  while right < len:',
        '    if get(left) > get(right): swap(left, right)',
        '    left = left + 1, right = right + 1',
        '  if gap == 1: break',
        '  gap = ceil(gap / 2)'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'void mergeArrays(vector<int>& a, vector<int>& b) {',
        '    int m = static_cast<int>(a.size());',
        '    int n = static_cast<int>(b.size());',
        '    int len = m + n;',
        '    if (len <= 1) return;',
        '    auto at = [&](int idx) -> int& {',
        '        return idx < m ? a[idx] : b[idx - m];',
        '    };',
        '    int gap = (len + 1) / 2;',
        '    while (gap > 0) {',
        '        int left = 0, right = gap;',
        '        while (right < len) {',
        '            if (at(left) > at(right)) {',
        '                swap(at(left), at(right));',
        '            }',
        '            ++left;',
        '            ++right;',
        '        }',
        '        if (gap == 1) break;',
        '        gap = (gap + 1) / 2;',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can we sort the combined sequence `a + b` in-place without calling an external sort?',
          answer: 'Compare pairs a fixed `gap` apart across `a` and `b` treated as one array, swapping out-of-order pairs, and shrink `gap` by half each pass down to `1`.',
          code: [
            'compare & swap pairs at gap = ceil(len / 2) across a + b, halving gap down to 1'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (gap passes & pair sweep)',
          question: 'What are the two nested loops in the gap method?',
          answer: 'The outer loop shrinks `gap` from `ceil(len / 2)` down to `1`; the inner loop slides `(left, right)` with `right = left + gap` across the combined length `len`.',
          code: [
            'while gap > 0:',
            '  left = 0, right = gap',
            '  while right < len:',
            '    compare & swap virtual positions left and right',
            '    left = left + 1, right = right + 1',
            '  shrink gap'
          ],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How does virtual index `idx` map onto `a` or `b`?',
          answer: 'If `idx < m`, it refers to `a[idx]`; otherwise it refers to `b[idx - m]`. Swap whenever `get(left) > get(right)`.',
          code: [
            'while gap > 0:',
            '  left = 0, right = gap',
            '  while right < len:',
            '    if get(left) > get(right): swap(left, right)',
            '    left = left + 1, right = right + 1',
            '  shrink gap'
          ],
          added: [3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How do we compute `ceil(len / 2)` using integer division?',
          answer: '`len = m + n` and `gap = (len + 1) / 2` (which equals `ceil(len / 2)` for every positive integer).',
          code: [
            'len = m + n',
            'gap = ceil(len / 2)',
            'while gap > 0:',
            '  left = 0, right = gap',
            '  while right < len:',
            '    if get(left) > get(right): swap(left, right)',
            '    left = left + 1, right = right + 1',
            '  gap = ceil(gap / 2)'
          ],
          added: [0, 1, 7]
        },
        {
          label: '5. The decision (stopping after gap == 1)',
          question: 'What bug happens if you write `gap = ceil(gap / 2)` without `if gap == 1: break`?',
          answer: 'Because `ceil(1 / 2) == 1`, `gap` would stay `1` forever in an infinite loop! Breaking right after the `gap == 1` pass ends the loop cleanly.',
          code: [
            'len = m + n',
            'gap = ceil(len / 2)',
            'while gap > 0:',
            '  left = 0, right = gap',
            '  while right < len:',
            '    if get(left) > get(right): swap(left, right)',
            '    left = left + 1, right = right + 1',
            '  if gap == 1: break',
            '  gap = ceil(gap / 2)'
          ],
          added: [7]
        },
        {
          label: '6. The edges (len <= 1 & empty halves)',
          question: 'What if `m + n <= 1`, or one of `a`, `b` is empty?',
          answer: '`if len <= 1: return` exits immediately on 0 or 1 total elements; if one array is empty, `get(idx)` automatically routes every index to the non-empty array.',
          code: [
            'len = m + n',
            'if len <= 1: return',
            'gap = ceil(len / 2)',
            'while gap > 0:',
            '  left = 0, right = gap',
            '  while right < len:',
            '    if get(left) > get(right): swap(left, right)',
            '    left = left + 1, right = right + 1',
            '  if gap == 1: break',
            '  gap = ceil(gap / 2)'
          ],
          added: [1]
        }
      ],
      generateSteps(input) {
        const m = input.a.length;
        const n = input.b.length;
        const len = m + n;
        const arr = [
          ...input.a.map((val, idx) => ({ id: `a-${idx}`, val })),
          ...input.b.map((val, idx) => ({ id: `b-${idx}`, val }))
        ];
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const split = m > 0 && n > 0 ? m - 1 : undefined;

        if (len <= 1) {
          steps.push({
            items: snap(),
            say: 'Total length <= 1 — already merged.',
            vars: { m, n, len },
            pseudoLine: 1,
            cppLine: 8,
            active: [],
            compare: [],
            swapping: [],
            sorted: len === 1 ? [0] : [],
            special: {},
            result: { a: [...input.a], b: [...input.b] }
          });
          return steps;
        }

        let gap = Math.ceil(len / 2);
        steps.push({
          items: snap(),
          say: `Combined length = ${len}. Start with gap = ceil(${len} / 2) = ${gap}.`,
          vars: { m, n, len, gap },
          pseudoLine: [0, 2],
          cppLine: [7, 12],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          ...(split !== undefined ? { split } : {})
        });

        while (gap > 0) {
          let left = 0;
          let right = gap;
          while (right < len) {
            const swapped = arr[left].val > arr[right].val;
            if (swapped) {
              const tmp = arr[left];
              arr[left] = arr[right];
              arr[right] = tmp;
            }
            steps.push({
              items: snap(),
              say: swapped
                ? `gap = ${gap}: swap index ${left} (${arr[right].val}) and index ${right} (${arr[left].val}).`
                : `gap = ${gap}: index ${left} (${arr[left].val}) <= index ${right} (${arr[right].val}) -> keep.`,
              vars: { gap, left, right },
              pseudoLine: 6,
              cppLine: swapped ? [16, 17] : 16,
              active: swapped ? [] : [left, right],
              compare: [left, right],
              swapping: swapped ? [left, right] : [],
              sorted: [],
              special: {},
              pointers: { left, right },
              ...(split !== undefined ? { split } : {})
            });
            left++;
            right++;
          }
          if (gap === 1) break;
          gap = Math.ceil(gap / 2);
        }

        const resA = arr.slice(0, m).map((it) => it.val);
        const resB = arr.slice(m).map((it) => it.val);
        steps.push({
          items: snap(),
          say: `Gap 1 pass finished! a = [${resA.join(', ')}], b = [${resB.join(', ')}].`,
          vars: { m, n },
          pseudoLine: 8,
          cppLine: 22,
          active: [],
          compare: [],
          swapping: [],
          sorted: Array.from({ length: len }, (_, k) => k),
          special: {},
          ...(split !== undefined ? { split } : {}),
          result: { a: resA, b: resB }
        });

        return steps;
      }
    }
  ],
  slips: [
    'Forgetting `if (gap == 1) break;` in the gap method — since `ceil(1 / 2) == 1`, the loop spins forever.',
    'Using `gap / 2` (floor) instead of `(gap + 1) / 2` (ceil), which can skip necessary gap sizes and leave elements unsorted.',
    'In swap-and-sort, forgetting to sort `a` and `b` after swapping across the boundary — swapping partitions the values into the right arrays, not into sorted order.'
  ],
  cost: {
    time: '$O((m + n) \\log(m + n))$',
    timeExplain: 'The gap method runs $\\lceil \\log_2(m + n) \\rceil$ passes, each scanning up to $m + n$ pairs; swap-and-sort takes $O(\\min(m, n) + m \\log m + n \\log n)$.',
    space: '$O(1)$',
    spaceExplain: 'Both swap-and-sort and the gap method rearrange `a` and `b` completely in-place.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/merge-two-sorted-arrays-without-extra-space',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/merge-two-sorted-arrays-without-extra-space'
  }
};
