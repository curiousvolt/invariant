import { L, box, travel, label } from '../../js/art.js';

export default {
  slug: 'merge-sorting',
  topic: 'sorting',
  title: 'Merge Sort',
  summary: 'Split the list in half until single items remain, then zip the sorted halves back together in order.',
  defaultNumbers: [38, 27, 43, 10, 27, 15],
  makeInput() {
    const nums = Array.from({ length: 6 }, () => 2 + Math.floor(Math.random() * 48));
    if (Math.random() < 0.5) nums[3] = nums[1];
    if (nums.every((v, i) => i === 0 || nums[i - 1] <= v)) {
      const t = nums[0]; nums[0] = nums[5]; nums[5] = t;
      if (nums[0] === nums[5]) nums[0] = Math.min(49, nums[0] + 7);
    }
    return nums;
  },
  expected(input) {
    return [...input].sort((a, b) => a - b);
  },
  art: {
    // Shows: three very different inputs all taking the same steady speed bar on the right
    why:
      box(14, 18, 48, 20) + label(38, 31, 'random') +
      box(14, 52, 48, 20) + label(38, 65, 'sorted') +
      box(14, 86, 48, 20) + label(38, 99, 'reverse') +
      L('M62 28H112M62 62H112M62 96H112') +
      box(112, 18, 86, 20, 'sage') +
      box(112, 52, 86, 20, 'sage') +
      box(112, 86, 86, 20, 'sage') +
      travel('M62 28H196', 'sage', '3.2s') +
      travel('M62 62H196', 'sage', '3.2s') +
      travel('M62 96H196', 'sage', '3.2s') +
      label(155, 122, 'same steady speed'),
    // Shows: small sorted disk chunks flowing sequentially into one long merged tape
    story:
      box(14, 16, 46, 22, 'blue') + label(37, 30, 'chunk 1') +
      box(14, 50, 46, 22, 'blue') + label(37, 64, 'chunk 2') +
      box(14, 84, 46, 22, 'blue') + label(37, 98, 'chunk 3') +
      L('M60 27C88 27 88 61 110 61M60 61H110M60 95C88 95 88 61 110 61') +
      box(110, 47, 96, 28, 'sage') +
      L('M134 47V75M158 47V75M182 47V75') +
      travel('M60 27C88 27 88 61 110 61H202', 'sage') +
      travel('M60 95C88 95 88 61 110 61H202', 'clay') +
      label(158, 92, '1 merged stream'),
    // Shows: a bar of 1,024 halving again and again down to pieces of size 1, with ? cuts
    guess:
      box(16, 12, 148, 18, 'blue') + label(90, 25, '1,024') +
      box(16, 38, 70, 16, 'sage') + box(94, 38, 70, 16, 'sage') +
      box(16, 62, 32, 14, 'sand') + box(54, 62, 32, 14, 'sand') +
      box(94, 62, 32, 14, 'sand') + box(132, 62, 32, 14, 'sand') +
      label(90, 92, '· · ·') +
      box(16, 100, 14, 14, 'clay', 3) + box(38, 100, 14, 14, 'clay', 3) +
      box(128, 100, 14, 14, 'clay', 3) + box(150, 100, 14, 14, 'clay', 3) +
      label(90, 111, 'size 1') +
      L('M174 16H182V112H174') +
      travel('M182 16V112', 'clay', '3.4s') +
      label(198, 68, '? cuts')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  vector<vector<int>> fixed = {{}, {1}, {2, 1}, {3, 3, 3}, {1, 2, 3, 4}, {5, 4, 3, 2, 1}, {-4, 0, -4, 9}};',
    '  for (auto a : fixed) { auto b = a; sort(b.begin(), b.end()); sortArray(a); if (a != b) return 1; }',
    '  for (int t = 0; t < 200; t++) {',
    '    vector<int> a(rand() % 35);',
    '    for (int& x : a) x = rand() % 50 - 10;',
    '    auto b = a; sort(b.begin(), b.end()); sortArray(a);',
    '    if (a != b) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Some sorting methods slow down badly on unlucky input, but Merge Sort keeps the same steady speed on every list.',
    uses: [
      {
        title: 'Sorting huge files on disk',
        detail: 'Databases sort chunks that fit in memory and merge them sequentially, because merging only reads each chunk from left to right.'
      },
      {
        title: 'Keeping equal items in order',
        detail: 'Because it picks the left item on ties, equal values keep their original order, which matters when sorting tables by multiple columns.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'John von Neumann wrote a Merge Sort program in 1945 for the EDVAC computer — one of the earliest computer programs ever written. The same idea still runs in databases and distributed systems today: when a dataset is too big for RAM, you sort chunks in memory, write them to disk, and merge them in a single sequential stream.'
  },
  guessFirst: {
    question: 'If you give Merge Sort a list of $1{,}024$ numbers, how many times can the list be cut in half before every piece has size $1$?',
    choices: [
      '$10$ times',
      '$32$ times',
      '$512$ times'
    ],
    correctIndex: 0,
    explanation: 'Since $1{,}024 = 2^{10}$, halving ten times shrinks $1{,}024$ all the way down to $1$. That is why Merge Sort only needs $\\log_2 n$ merge levels, keeping its total work at $O(n \\log n)$.'
  },
  onlyOneNote: 'Merge Sort has one core divide-and-conquer method: split to single items, then merge pairs of sorted halves. Variations only change whether you split top-down with recursion or bottom-up with loops.',
  approaches: [
    {
      id: 'standard',
      name: 'Standard',
      wasteful: null,
      idea: 'Cut the range in two at mid, let recursion sort each half, then merge the two sorted halves into a temporary list and copy it back.',
      hasCallStack: true,
      vizMode: 'merge',
      pseudo: [
        'procedure mergeSort(a, low, high)',
        '  if low >= high: return',
        '  mid = (low + high) / 2',
        '  mergeSort(a, low, mid)',
        '  mergeSort(a, mid + 1, high)',
        '  merge(a, low, mid, high)',
        'procedure merge(a, low, mid, high)',
        '  left = low, right = mid + 1, temp = []',
        '  while left <= mid and right <= high',
        '    if a[left] <= a[right]',
        '      append a[left] to temp; left = left + 1',
        '    else',
        '      append a[right] to temp; right = right + 1',
        '  append remaining items from left half to temp',
        '  append remaining items from right half to temp',
        '  copy temp back into a[low..high]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'void merge(vector<int>& a, int low, int mid, int high) {',
        '  vector<int> temp;',
        '  int left = low, right = mid + 1;',
        '  while (left <= mid && right <= high) {',
        '    if (a[left] <= a[right]) {',
        '      temp.push_back(a[left++]);',
        '    } else {',
        '      temp.push_back(a[right++]);',
        '    }',
        '  }',
        '  while (left <= mid) temp.push_back(a[left++]);',
        '  while (right <= high) temp.push_back(a[right++]);',
        '  for (int i = 0; i < (int)temp.size(); i++) {',
        '    a[low + i] = temp[i];',
        '  }',
        '}',
        '',
        'void mergeSort(vector<int>& a, int low, int high) {',
        '  if (low >= high) return;',
        '  int mid = low + (high - low) / 2;',
        '  mergeSort(a, low, mid);',
        '  mergeSort(a, mid + 1, high);',
        '  merge(a, low, mid, high);',
        '}',
        '',
        'void sortArray(vector<int>& a) {',
        '  if (!a.empty()) mergeSort(a, 0, (int)a.size() - 1);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How would you explain Merge Sort to a friend without code?',
          answer: 'Keep splitting the list in half until each piece has one item. A single item is already sorted, so now merge pairs of sorted pieces back together.',
          code: [
            'split the array into two halves',
            'sort each half, then merge them in order'
          ],
          added: [0, 1]
        },
        {
          label: '2. What repeats (outer recursion)',
          question: 'What smaller subproblems does each call create?',
          answer: 'Each call sorts the left half from $\\text{low}$ to $\\text{mid}$, sorts the right half from $\\text{mid} + 1$ to $\\text{high}$, and then merges those two halves.',
          code: [
            'procedure mergeSort(a, low, high)',
            '  mergeSort(a, low, mid)',
            '  mergeSort(a, mid + 1, high)',
            '  merge(a, low, mid, high)'
          ],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What repeats inside (work per call)',
          question: 'What work happens inside merge?',
          answer: 'Walk through both sorted halves at the same time, repeatedly picking the smaller front item into a temporary list, then copy it back.',
          code: [
            'procedure mergeSort(a, low, high)',
            '  mergeSort(a, low, mid)',
            '  mergeSort(a, mid + 1, high)',
            '  merge(a, low, mid, high)',
            'procedure merge(a, low, mid, high)',
            '  while both halves still have items',
            '    take the smaller front item into temp',
            '  copy temp back into a[low..high]'
          ],
          added: [4, 5, 6, 7]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which indices and buffers do we need to track?',
          answer: 'We need mid to split the range, left and right to mark the front of each half, and temp to hold the merged items safely.',
          code: [
            'procedure mergeSort(a, low, high)',
            '  mid = (low + high) / 2',
            '  mergeSort(a, low, mid)',
            '  mergeSort(a, mid + 1, high)',
            '  merge(a, low, mid, high)',
            'procedure merge(a, low, mid, high)',
            '  left = low, right = mid + 1, temp = []',
            '  while left <= mid and right <= high',
            '    take the smaller front item into temp',
            '  copy temp back into a[low..high]'
          ],
          added: [1, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'How do we choose which item goes into temp next?',
          answer: 'Compare $a[\\text{left}]$ and $a[\\text{right}]$. If $a[\\text{left}] \\le a[\\text{right}]$, take the left item (using $\\le$ keeps ties in original order); otherwise take the right item.',
          code: [
            'procedure mergeSort(a, low, high)',
            '  mid = (low + high) / 2',
            '  mergeSort(a, low, mid)',
            '  mergeSort(a, mid + 1, high)',
            '  merge(a, low, mid, high)',
            'procedure merge(a, low, mid, high)',
            '  left = low, right = mid + 1, temp = []',
            '  while left <= mid and right <= high',
            '    if a[left] <= a[right]',
            '      append a[left] to temp; left = left + 1',
            '    else',
            '      append a[right] to temp; right = right + 1',
            '  copy temp back into a[low..high]'
          ],
          added: [8, 9, 10, 11]
        },
        {
          label: '6. The edges (base case, start, stop)',
          question: 'When does recursion stop, and what if one half runs out early?',
          answer: 'Stop splitting when $\\text{low} \\ge \\text{high}$ (zero or one item). After the merge loop ends, copy any leftover items from whichever half still has some.',
          code: [
            'procedure mergeSort(a, low, high)',
            '  if low >= high: return',
            '  mid = (low + high) / 2',
            '  mergeSort(a, low, mid)',
            '  mergeSort(a, mid + 1, high)',
            '  merge(a, low, mid, high)',
            'procedure merge(a, low, mid, high)',
            '  left = low, right = mid + 1, temp = []',
            '  while left <= mid and right <= high',
            '    if a[left] <= a[right]',
            '      append a[left] to temp; left = left + 1',
            '    else',
            '      append a[right] to temp; right = right + 1',
            '  append remaining items from left half to temp',
            '  append remaining items from right half to temp',
            '  copy temp back into a[low..high]'
          ],
          added: [1, 13, 14]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const stack = [];

        const pushStep = (extra) => {
          steps.push({
            items: arr.map((it) => ({ ...it })),
            say: '',
            vars: {},
            pseudoLine: 0,
            cppLine: 20,
            active: [],
            compare: [],
            swapping: [],
            sorted: [],
            special: {},
            pivot: -1,
            range: [0, Math.max(0, n - 1)],
            split: -1,
            lifted: [],
            callStack: [...stack],
            ...extra
          });
        };

        if (n <= 1) {
          pushStep({
            say: n === 0 ? 'List is empty, so it is already sorted.' : 'Only one item, so it is already sorted.',
            vars: { low: 0, high: Math.max(0, n - 1) },
            pseudoLine: 1,
            cppLine: 21,
            sorted: arr.map((_, idx) => idx),
            result: arr.map((it) => it.val)
          });
          return steps;
        }

        const merge = (low, mid, high) => {
          stack.push(`merge(${low}, ${mid}, ${high})`);
          const leftSlice = arr.slice(low, mid + 1);
          const rightSlice = arr.slice(mid + 1, high + 1);
          let li = 0;
          let ri = 0;
          const merged = [];

          const tempText = () => (merged.length ? `[${merged.map((x) => x.val).join(', ')}]` : '[]');

          pushStep({
            say: `Merge sorted halves [${low}..${mid}] and [${mid + 1}..${high}].`,
            vars: { low, mid, high, left: low, right: mid + 1, temp: tempText() },
            pseudoLine: 7,
            cppLine: 5,
            range: [low, high],
            split: mid
          });

          while (li < leftSlice.length && ri < rightSlice.length) {
            const leftIdx = low + li;
            const rightIdx = mid + 1 + ri;
            const leftVal = leftSlice[li].val;
            const rightVal = rightSlice[ri].val;

            pushStep({
              say: `Compare ${leftVal} (left) and ${rightVal} (right).`,
              vars: { low, mid, high, left: leftIdx, right: rightIdx, temp: tempText() },
              pseudoLine: 9,
              cppLine: 7,
              compare: [leftIdx, rightIdx],
              range: [low, high],
              split: mid
            });

            if (leftVal <= rightVal) {
              merged.push(leftSlice[li]);
              pushStep({
                say: `${leftVal} <= ${rightVal}, so take ${leftVal} from the left half into temp.`,
                vars: { low, mid, high, left: leftIdx + 1, right: rightIdx, temp: tempText() },
                pseudoLine: 10,
                cppLine: 8,
                active: [leftIdx],
                lifted: [leftIdx],
                range: [low, high],
                split: mid
              });
              li++;
            } else {
              merged.push(rightSlice[ri]);
              pushStep({
                say: `${rightVal} < ${leftVal}, so take ${rightVal} from the right half into temp.`,
                vars: { low, mid, high, left: leftIdx, right: rightIdx + 1, temp: tempText() },
                pseudoLine: 12,
                cppLine: 10,
                active: [rightIdx],
                lifted: [rightIdx],
                range: [low, high],
                split: mid
              });
              ri++;
            }
          }

          if (li < leftSlice.length) {
            const leftoverIndices = [];
            while (li < leftSlice.length) {
              leftoverIndices.push(low + li);
              merged.push(leftSlice[li]);
              li++;
            }
            pushStep({
              say: `Append remaining left-half items into temp.`,
              vars: { low, mid, high, left: mid + 1, right: mid + 1 + ri, temp: tempText() },
              pseudoLine: 13,
              cppLine: 13,
              active: leftoverIndices,
              lifted: leftoverIndices,
              range: [low, high],
              split: mid
            });
          }

          if (ri < rightSlice.length) {
            const leftoverIndices = [];
            while (ri < rightSlice.length) {
              leftoverIndices.push(mid + 1 + ri);
              merged.push(rightSlice[ri]);
              ri++;
            }
            pushStep({
              say: `Append remaining right-half items into temp.`,
              vars: { low, mid, high, left: low + li, right: high + 1, temp: tempText() },
              pseudoLine: 14,
              cppLine: 14,
              active: leftoverIndices,
              lifted: leftoverIndices,
              range: [low, high],
              split: mid
            });
          }

          for (let k = 0; k < merged.length; k++) {
            arr[low + k] = merged[k];
          }

          const mergedIndices = [];
          for (let k = low; k <= high; k++) mergedIndices.push(k);

          pushStep({
            say: `Copy temp back into slots ${low}..${high}. This range is now sorted.`,
            vars: { low, mid, high, temp: tempText() },
            pseudoLine: 15,
            cppLine: 16,
            active: mergedIndices,
            sorted: low === 0 && high === n - 1 ? mergedIndices : [],
            range: [low, high],
            split: -1
          });

          stack.pop();
        };

        const mergeSort = (low, high) => {
          stack.push(`mergeSort(${low}, ${high})`);

          if (low >= high) {
            pushStep({
              say: `Range [${low}..${high}] has 1 item (${arr[low].val}), so return.`,
              vars: { low, high },
              pseudoLine: 1,
              cppLine: 21,
              active: [low],
              range: [low, high],
              split: -1
            });
            stack.pop();
            return;
          }

          const mid = Math.floor((low + high) / 2);
          pushStep({
            say: `Split range [${low}..${high}] at mid = ${mid} into [${low}..${mid}] and [${mid + 1}..${high}].`,
            vars: { low, mid, high },
            pseudoLine: 2,
            cppLine: 22,
            range: [low, high],
            split: mid
          });

          mergeSort(low, mid);
          mergeSort(mid + 1, high);
          merge(low, mid, high);

          stack.pop();
        };

        mergeSort(0, n - 1);

        pushStep({
          say: 'All halves are merged. The entire list is sorted!',
          vars: { low: 0, high: n - 1 },
          pseudoLine: 0,
          cppLine: 29,
          sorted: arr.map((_, idx) => idx),
          range: [0, n - 1],
          split: -1,
          callStack: [],
          result: arr.map((it) => it.val)
        });

        return steps;
      }
    }
  ],
  slips: [
    'Using $\\text{mid} = (\\text{low} + \\text{high}) / 2$ in C++ can overflow for very large indices; writing $\\text{low} + (\\text{high} - \\text{low}) / 2$ avoids that.',
    'Forgetting the two leftover loops after the main merge while-loop drops the largest items from whichever half finished last.',
    'Writing $a[\\text{left}] < a[\\text{right}]$ instead of $\\le$ breaks stability when equal numbers appear in both halves.',
    'Writing $a[i] = \\text{temp}[i]$ instead of $a[\\text{low} + i] = \\text{temp}[i]$ overwrites the start of the whole array instead of the current slice.'
  ],
  cost: {
    time: '$O(n \\log n)$',
    timeExplain: 'The list splits in half $\\log_2 n$ times, and each level merges all $n$ items in one linear pass.',
    space: '$O(n)$',
    spaceExplain: 'Merging needs a temporary buffer of up to $n$ items, plus $O(\\log n)$ stack frames for recursion.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/merge-sorting',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sorting/merge-sort-algorithm'
  }
};
