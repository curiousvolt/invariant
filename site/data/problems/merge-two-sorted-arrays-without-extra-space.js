import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'merge-two-sorted-arrays-without-extra-space',
  topic: 'arrays',
  title: 'Merge two sorted arrays without extra space',
  summary: 'Two lists, `a` with $m$ items and `b` with $n$ items, are each sorted; rearrange them so `a` holds the $m$ smallest and `b` the $n$ largest, both still sorted.',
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
    hook: 'Sorting across two lists without a spare one makes you think about which side each value belongs on.',
    uses: [
      {
        title: 'Tight memory',
        detail: 'On a small device there may be no room for a third list.'
      },
      {
        title: 'Comparing across a gap',
        detail: 'Comparing items far apart moves badly placed values a long way in one swap.'
      }
    ]
  },
  story: {
    title: 'Two ways without a spare list',
    text: 'With a spare list this is easy: merge and copy back. Without it, one way is to trade values across the middle until each list holds the right ones, then sort each list. Another way treats the two lists as one long one and compares items a set distance apart, shrinking the distance each round, much like Shell sort.'
  },
  guessFirst: {
    question: 'Two shelves of books are each sorted by height. All the short books should end up on the first shelf. You trade the tallest book there for the shortest on the second, then the next tallest for the next shortest. At some point the pair you hold is already the right way round. What now?',
    choices: [
      'Stop trading: all remaining pairs are fine',
      [
        'Carry on to the end to be safe',
        'Every later pair is even more clearly in order.'
      ],
      [
        'Start again from the first pair',
        'The books already traded are on the correct shelves.'
      ]
    ],
    correctIndex: 0,
    explanation: 'The books left on the first shelf are no taller than the one you hold, and those left on the second are no shorter. So none of them needs to move across.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'extra-buffer',
      name: 'Merge with a spare list',
      wasteful: null,
      idea: 'Merge the two lists into a spare list `temp`, always taking the smaller front item. Then copy the first $m$ items back into `a` and the rest into `b`.',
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
          question: 'Two piles of exam papers are each sorted by mark, and you have an empty table. How do you make one sorted pile?',
          answer: 'Keep taking the lower of the two top papers, then split the pile back.',
          choices: [
            { text: 'Keep taking the lower of the two top papers', why: 'Each paper is handled once.', right: true },
            { text: 'Throw both on the table and sort from scratch', why: 'That wastes the order the piles already have.' },
            { text: 'Put one whole pile on top of the other', why: 'The marks would not be in order where the piles meet.' }
          ],
          code: [
            'merge a and b into temp with two pointers, then copy back into a and b'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (two-pointer loop)',
          question: 'How long does the main merging go on?',
          answer: 'While both lists still have items. After that, copy what is left.',
          choices: [
            { text: 'While both lists still have items', why: 'Once one runs out, there is nothing to compare.', right: true },
            { text: 'Until both lists are used up', why: 'You cannot compare with an empty list.' },
            { text: 'Exactly $m$ times', why: 'The merge may use more or fewer items from `a`.' }
          ],
          code: [
            'while i < m and j < n:',
            '  append the smaller of a[i], b[j] to temp and advance its pointer',
            'append leftovers and copy temp back'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The front of `a` is $4$ and the front of `b` is $3$. What happens?',
          answer: 'Take the $3$ from `b` and move `b`\'s finger $j$ on. On a tie, take from `a`.',
          choices: [
            { text: 'Take both values', why: 'The $4$ may not be the next smallest.' },
            { text: 'Take the $3$ and move $j$', why: 'Only the finger you took from moves.', right: true },
            { text: 'Take the $4$ and move $i$', why: 'The smaller value must go first.' }
          ],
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
          question: 'What do you keep while merging?',
          answer: 'A finger $i$ on `a`, a finger $j$ on `b`, and the spare list `temp`.',
          choices: [
            { text: 'Two fingers and the spare list', why: 'That tells you what is used and holds the result.', right: true },
            { text: 'One finger for both lists', why: 'The two lists are used up at different speeds.' },
            { text: 'Only the spare list', why: 'You would not know which items you already took.' }
          ],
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
          question: '`temp` is full and $m$ is $3$. Which part goes back to `a`?',
          answer: 'The first $m$ items. The other $n$ go into `b`.',
          choices: [
            { text: 'The first three', why: 'They are the three smallest.', right: true },
            { text: 'The last three', why: 'Those are the largest.' },
            { text: 'Every other item', why: 'Both lists must end up as solid sorted blocks.' }
          ],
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
          question: '`b` is empty. What happens?',
          answer: 'The main loop never runs, `a` is copied to `temp` and back, and nothing changes.',
          choices: [
            { text: '`a` is emptied', why: 'Its items are copied out and back again.' },
            { text: 'Nothing changes', why: 'One sorted list is already the answer.', right: true },
            { text: 'The loop never ends', why: 'The loop needs both lists to have items, so it does not start.' }
          ],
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
          say: `a has ${m} items (left) and b has ${n} items (right).`,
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
        let asked = 0;
        while (i < m && j < n) {
          const x = arr[i].val;
          const y = arr[m + j].val;
          const takeA = x <= y;
          const look = asked < 3 ? (asked++, {
            say: `The front of a is ${x} and the front of b is ${y}.`,
            ask: {
              q: `a offers ${x} and b offers ${y}. What goes into temp next?`,
              choices: [
                { text: `${y} from b`, why: takeA ? (x === y ? 'On a tie the code takes from a.' : `${x} is smaller and must go first.`) : 'It is the smaller of the two.', right: !takeA },
                { text: 'Both of them, a first', why: 'The bigger one may not be the next smallest.' },
                { text: `${x} from a`, why: takeA ? (x === y ? 'On a tie the code takes from a.' : 'It is the smaller of the two.') : `${y} is smaller and must go first.`, right: takeA }
              ]
            },
            trays: [{ label: 'temp', items: snapTemp(), active: [] }],
            vars: { i, j },
            active: [],
            pseudoLine: 1,
            cppLine: 9
          }) : null;
          if (takeA) {
            temp.push(arr[i]);
            steps.push({
              items: snap(),
              trays: [{ label: 'temp', items: snapTemp(), active: [temp.length - 1] }],
              say: `${arr[i].val} from a is not bigger than ${arr[m + j].val}. Put it into temp.`,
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
            if (look) Object.assign(steps[steps.length - 1], look);
            i++;
          } else {
            temp.push(arr[m + j]);
            steps.push({
              items: snap(),
              trays: [{ label: 'temp', items: snapTemp(), active: [temp.length - 1] }],
              say: `${arr[m + j].val} from b is smaller than ${arr[i].val}. Put it into temp.`,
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
            if (look) Object.assign(steps[steps.length - 1], look);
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
          say: `The rest goes into temp, and temp is copied back: a = [${resA.join(', ')}], b = [${resB.join(', ')}].`,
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
      name: 'Trade across, then sort',
      wasteful: 'The spare list takes room for all $m + n$ items.',
      idea: 'Point `left` at the end of `a` and `right` at the start of `b`. While `a[left]` is bigger than `b[right]`, swap them and move inwards. Then sort each list.',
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
          question: 'Without a spare list, how can the small values all get into `a`?',
          answer: 'Keep trading the largest of `a` for the smallest of `b` while that helps, then sort both.',
          choices: [
            { text: 'Trade big ones out of `a`, then sort', why: 'First the right values, then the right order.', right: true },
            { text: 'Sort `a` and `b` again', why: 'They are already sorted, and nothing crosses over.' },
            { text: 'Swap the first items of both', why: 'The first of `a` is its smallest, which should stay.' }
          ],
          code: [
            'swap biggest of a with smallest of b until a <= b, then sort a and b'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (inward two-pointer loop)',
          question: 'How do the two positions move?',
          answer: '`left` walks backwards through `a` and `right` walks forwards through `b`.',
          choices: [
            { text: 'Both walk backwards', why: 'That would start with the largest of `b`.' },
            { text: 'From the largest of `a`, the smallest of `b`', why: 'Those are the values most likely to be on the wrong side.', right: true },
            { text: 'Both walk forwards', why: 'That would start with the smallest of `a`.' }
          ],
          code: [
            'while left >= 0 and right < n:',
            '  compare a[left] and b[right]; swap or stop',
            'sort a and sort b'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: '`a[left]` is $8$ and `b[right]` is $3$. What happens?',
          answer: 'Swap them, then move `left` back and `right` on.',
          choices: [
            { text: 'Swap them and move both inwards', why: 'Each value goes to the correct side.', right: true },
            { text: 'Move `left` back without swapping', why: '$8$ would stay on the small side.' },
            { text: 'Swap them and stay put', why: 'The new values there have already been dealt with.' }
          ],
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
          answer: '`left = m - 1`, the last item of `a`. `right = 0`, the first item of `b`.',
          choices: [
            { text: '$m - 1$ and $0$', why: 'The largest of `a` and the smallest of `b`.', right: true },
            { text: '$0$ and $0$', why: '`a[0]` is the smallest of `a`.' },
            { text: '$m$ and $n$', why: 'Both are one past the end.' }
          ],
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
          question: '`a[left]` is $4$ and `b[right]` is $9$. Why can you stop at once?',
          answer: 'Earlier items of `a` are no bigger than $4$, and later items of `b` are no smaller than $9$.',
          choices: [
            { text: 'No later pair can be out of order', why: 'Sorted lists guarantee it.', right: true },
            { text: 'The two positions have met', why: 'They are in different lists and need not meet.' },
            { text: 'Only one swap is ever needed', why: 'There may have been many swaps already.' }
          ],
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
          question: '`b` is empty. What does the method do?',
          answer: 'The loop never runs, and sorting leaves `a` as it was.',
          choices: [
            { text: 'It moves `a` into `b`', why: 'Lengths never change.' },
            { text: 'It trades nothing', why: 'There is nothing to trade with.', right: true },
            { text: 'It reads `b[0]` and fails', why: 'The test `right < n` stops that.' }
          ],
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
          say: `left = ${left} is the end of a. right = 0 is the start of b.`,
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

        let asked = 0;
        while (left >= 0 && right < n) {
          const rIdx = m + right;
          if (asked < 3) {
            asked++;
            const x = arr[left].val;
            const y = arr[rIdx].val;
            steps.push({
              items: snap(),
              say: `In a you are at ${x}. In b you are at ${y}.`,
              ask: {
                q: `a holds ${x} here and b holds ${y}. What now?`,
                choices: [
                  { text: 'Stop trading', why: x <= y ? 'This pair is in order, so all the others are too.' : `${x} is bigger than ${y}, so they are on the wrong sides.`, right: x <= y },
                  { text: `Swap ${x} and ${y}`, why: x > y ? 'The smaller value belongs in a.' : 'They are already on the correct sides.', right: x > y },
                  { text: 'Skip this a item and try the one before', why: x > y ? 'The bigger value would stay in a.' : 'Items before it are no bigger, so there is nothing to find.' }
                ]
              },
              vars: { left, right },
              pseudoLine: 2,
              cppLine: 9,
              active: [left, rIdx],
              compare: [],
              swapping: [],
              sorted: [],
              special: {},
              pointers: { left, right: rIdx },
              ...(split !== undefined ? { split } : {})
            });
          }
          if (arr[left].val > arr[rIdx].val) {
            const tmp = arr[left];
            arr[left] = arr[rIdx];
            arr[rIdx] = tmp;
            steps.push({
              items: snap(),
              say: `${arr[rIdx].val} is bigger than ${arr[left].val}, so swap them across.`,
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
              say: `${arr[left].val} is not bigger than ${arr[rIdx].val}. Each list now has the right values, so stop.`,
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
                say: `Sorting ${name}: move ${arr[i].val} into its place.`,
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
          say: `Done without a spare list: a = [${resA.join(', ')}], b = [${resB.join(', ')}].`,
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
      wasteful: 'Sorting each list afterwards ignores most of the order the lists started with.',
      idea: 'Treat `a` followed by `b` as one long list. Compare items `gap` places apart and swap the wrong ones, then halve the gap (rounding up) until a round with gap $1$ is done.',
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
          question: 'Picture `a` and `b` side by side as one long list. How can you fix it with swaps only?',
          answer: 'Compare items a set distance apart, then shrink the distance until it is $1$.',
          choices: [
            { text: 'Compare items a shrinking distance apart', why: 'Far-off values jump first, then the small errors are fixed.', right: true },
            { text: 'Compare the two ends only', why: 'The middle would never be checked.' },
            { text: 'One round of neighbour swaps', why: 'One round cannot move a value far enough to the left.' }
          ],
          code: [
            'compare & swap pairs at gap = ceil(len / 2) across a + b, halving gap down to 1'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (gap passes & pair sweep)',
          question: 'What are the two loops?',
          answer: 'The outer one shrinks `gap`. The inner one slides the pair `left` and `right = left + gap` along the whole length.',
          choices: [
            { text: 'One shrinks the gap, one slides the pair', why: 'Each gap gets one full sweep.', right: true },
            { text: 'One over `a` and one over `b`', why: 'The two are treated as one list.' },
            { text: 'One repeats until nothing swaps, at the first gap', why: 'The gap has to shrink to finish the job.' }
          ],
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
          question: '`m` is $4$. Position $5$ of the long list is where?',
          answer: 'Positions below $m$ are in `a`. Position $5$ is `b[5 - 4]`, which is `b[1]`.',
          choices: [
            { text: '`b[5]`', why: 'Take away the length of `a` first.' },
            { text: '`b[1]`', why: '$5 - 4 = 1$.', right: true },
            { text: '`a[5]`', why: '`a` only has positions $0$ to $3$.' }
          ],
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
          question: 'The long list has $7$ items. What is the first gap?',
          answer: 'Half of $7$ rounded up, `(7 + 1) / 2 = 4`.',
          choices: [
            { text: '$4$', why: 'Half of $7$, rounded up.', right: true },
            { text: '$3$', why: 'That rounds down.' },
            { text: '$7$', why: 'There are not two items that far apart.' }
          ],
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
          question: 'The round with gap $1$ is done. What happens if the loop just halves the gap again?',
          answer: 'Half of $1$ rounded up is $1$, so it would repeat forever. Break after the gap $1$ round.',
          choices: [
            { text: 'The loop never ends', why: 'The gap stays at $1$.', right: true },
            { text: 'The gap becomes $0$ and it stops', why: 'Rounding up never reaches $0$.' },
            { text: 'The list gets unsorted', why: 'Sorted items are not swapped.' }
          ],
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
          question: 'There is only one item in total. What should happen?',
          answer: 'Return at once. If one list is empty but the other is not, the position rule still works.',
          choices: [
            { text: 'Report an error', why: 'One item is already sorted.' },
            { text: 'Return straight away', why: 'One item has nothing to be compared with.', right: true },
            { text: 'Compare the item with itself in a loop', why: 'A gap of $1$ has no pair here, and the check skips the work.' }
          ],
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
            say: 'At most one item in total, so there is nothing to do.',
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
          say: `Together there are ${len} items. The first gap is half of that, rounded up: ${gap}.`,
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

        let asked = 0;
        while (gap > 0) {
          let left = 0;
          let right = gap;
          while (right < len) {
            if (asked < 3) {
              asked++;
              const x = arr[left].val;
              const y = arr[right].val;
              steps.push({
                items: snap(),
                say: `gap = ${gap}. Compare position ${left} (${x}) with position ${right} (${y}).`,
                ask: {
                  q: `The gap is ${gap}. You see ${x}, and further along ${y}. What now?`,
                  choices: [
                    { text: 'Leave both where they are', why: x <= y ? 'The smaller or equal one is already first.' : `${x} is bigger than ${y}, so they are the wrong way round.`, right: x <= y },
                    { text: 'Shrink the gap right away', why: 'Finish comparing every pair at this gap first.' },
                    { text: 'Swap the two', why: x > y ? 'The bigger value must be further along.' : 'They are already in order.', right: x > y }
                  ]
                },
                vars: { gap, left, right },
                pseudoLine: 6,
                cppLine: 16,
                active: [left, right],
                compare: [],
                swapping: [],
                sorted: [],
                special: {},
                pointers: { left, right },
                ...(split !== undefined ? { split } : {})
              });
            }
            const swapped = arr[left].val > arr[right].val;
            if (swapped) {
              const tmp = arr[left];
              arr[left] = arr[right];
              arr[right] = tmp;
            }
            steps.push({
              items: snap(),
              say: swapped
                ? `gap = ${gap}: ${arr[right].val} is bigger than ${arr[left].val}, so swap them.`
                : `gap = ${gap}: ${arr[left].val} and ${arr[right].val} are in order. Keep them.`,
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
          say: `The round with gap 1 is done: a = [${resA.join(', ')}], b = [${resB.join(', ')}].`,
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
    'Leaving out `if (gap == 1) break;` in the gap method. Rounding half of $1$ up gives $1$ again, so the loop never ends.',
    'Rounding the gap down with `gap / 2` instead of up with `(gap + 1) / 2`, which can leave values out of order.',
    'After trading across, forgetting to sort `a` and `b`. Trading puts values in the right list, not in the right order.'
  ],
  quiz: [
    {
      q: '`a` is `[5, 6]` and `b` is `[1, 2]`. What do they become?',
      choices: [
        { text: '`a = [1, 2]`, `b = [5, 6]`', why: 'The two smallest go to `a` and the two largest to `b`.', right: true },
        { text: '`a = [1, 5]`, `b = [2, 6]`', why: '`a` must hold the two smallest values.' },
        { text: '`a = [5, 6]`, `b = [1, 2]`', why: 'Each list is sorted, but the small values are on the wrong side.' }
      ]
    },
    {
      q: '`a` is empty and `b` is `[3]`. What happens?',
      choices: [
        { text: 'An error', why: 'With nothing to compare, the loops do no work.' },
        { text: 'Both stay as they are', why: '`b` already holds the largest value and there is no room in `a`.', right: true },
        { text: 'The $3$ moves into `a`', why: '`a` has length $0$, so it can hold nothing.' }
      ]
    },
    {
      q: '`a` is `[1, 9]` and `b` is `[3, 4]`. After trading across, but before sorting, what is `b`?',
      choices: [
        { text: '`[9, 4]`', why: 'Only $9$ and $3$ trade places. Then $1$ is not bigger than $4$, so trading stops.', right: true },
        { text: '`[4, 9]`', why: 'That is `b` after it has been sorted.' },
        { text: '`[9, 1]`', why: '$1$ is smaller than $4$, so it stays in `a`.' }
      ]
    }
  ],
  history: 'The idea of comparing items a shrinking distance apart comes from Shell sort, which Donald Shell published in 1959.',
  cost: {
    time: '$O((m + n) \\log(m + n))$',
    timeExplain: 'For the gap method: about $\\log_2(m + n)$ rounds, each comparing fewer than $m + n$ pairs. Trading then sorting takes about $m \\log m + n \\log n$.',
    space: '$O(1)$',
    spaceExplain: 'Both of those rearrange `a` and `b` where they are, with no third list. The sorting step uses a little stack of its own.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/merge-two-sorted-arrays-without-extra-space',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/merge-two-sorted-arrays-without-extra-space'
  }
};
