import { L, box, travel, label } from '../../js/art.js';

export default {
  slug: 'merge-sorting',
  topic: 'sorting',
  title: 'Merge Sort',
  summary: 'Split the list in half until only single items are left, then merge the sorted halves back together in order.',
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
      label(155, 122, 'same steady speed'),
    // Shows: small sorted disk chunks flowing sequentially into one long merged tape
    story:
      box(14, 16, 46, 22, 'blue') + label(37, 30, 'chunk 1') +
      box(14, 50, 46, 22, 'blue') + label(37, 64, 'chunk 2') +
      box(14, 84, 46, 22, 'blue') + label(37, 98, 'chunk 3') +
      L('M60 27C88 27 88 61 110 61M60 61H110M60 95C88 95 88 61 110 61') +
      box(110, 47, 96, 28, 'sage') +
      L('M134 47V75M158 47V75M182 47V75') +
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
      label(202, 68, '? cuts')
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
    hook: 'Some sorting methods get very slow on an unlucky list. Merge sort does about the same amount of work whatever order the list starts in.',
    uses: [
      {
        title: 'Files too big for memory',
        detail: 'Sort pieces that fit, then merge them. Merging reads each piece from start to end, which suits files on disk.'
      },
      {
        title: 'Keeping ties in order',
        detail: 'On a tie it takes the left item first, so equal items stay in their original order. This helps when you sort a table by one column and then by another.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'What if the data does not fit in the computer\'s memory at all? Sort one memory-sized chunk at a time and save each to disk. Then merge the sorted chunks by reading only the front of each one. Databases use this idea for large sorts.'
  },
  guessFirst: {
    question: 'You have a pile of $1{,}024$ exam papers. You split it in two, then split every pile in two again, and so on. How many rounds of splitting until each pile has one paper?',
    choices: [
      '$10$ rounds',
      '$32$ rounds',
      '$512$ rounds'
    ],
    correctIndex: 0,
    explanation: 'Each round halves the pile size, and $1{,}024 = 2^{10}$, so ten rounds are enough. That is why merge sort has only about $\\log_2 n$ levels of merging, where $\\log_2 n$ means how many times you can halve $n$.'
  },
  onlyOneNote: 'Merge sort has one basic method: split down to single items, then merge sorted halves. Some versions split with recursion (a function calling itself), others build up with loops.',
  approaches: [
    {
      id: 'standard',
      name: 'Standard',
      wasteful: null,
      idea: 'Cut the list in two at the middle, sort each half the same way, then merge the two sorted halves into a spare list and copy it back.',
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
          question: 'You and friends must sort a big pile of papers. Merging two already sorted piles is easy. How can you use that?',
          answer: 'Keep splitting until each pile has one paper, which is already sorted. Then merge piles in pairs.',
          choices: [
            { text: 'Split in half, sort each half, then merge them', why: 'Small piles are easy, and merging sorted piles is quick.', right: true },
            { text: 'Split in half, sort each half, then stack one on top', why: 'The halves can have values that overlap, so stacking is not enough.' },
            { text: 'Merge the two halves first, then sort the result', why: 'Merging only works on halves that are already sorted.' }
          ],
          code: [
            'split the array into two halves',
            'sort each half, then merge them in order'
          ],
          added: [0, 1]
        },
        {
          label: '2. What repeats (outer recursion)',
          question: 'You are asked to sort positions $\\text{low}$ to $\\text{high}$. What smaller jobs do you hand out first?',
          answer: 'Sort $\\text{low}$ to $\\text{mid}$, sort $\\text{mid} + 1$ to $\\text{high}$, then merge. $\\text{mid}$ is the middle position.',
          choices: [
            { text: 'Sort each half, using the same method again', why: 'The same rule works on any piece, however small.', right: true },
            { text: 'Sort everything except the last item', why: 'That shrinks the job by just one each time and loses the speed.' },
            { text: 'Sort only the left half, then merge', why: 'The right half would still be mixed up.' }
          ],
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
          question: 'Two sorted piles lie face up: $2, 9$ and $4, 5$. How do you make one sorted pile?',
          answer: 'Keep taking the smaller of the two front items into a spare list, then copy it back.',
          choices: [
            { text: 'Keep taking the smaller of the two front items', why: 'The smallest item left is always at the front of one pile.', right: true },
            { text: 'Take one from each pile in turn', why: 'That gives $2, 4, 9, 5$, which is not sorted.' },
            { text: 'Take all of one pile, then all of the other', why: 'The piles overlap, so the result is not sorted.' }
          ],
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
          question: 'While merging, what must you keep track of?',
          answer: 'The front of each half ($\\text{left}$ and $\\text{right}$), the split point $\\text{mid}$, and a spare list $\\text{temp}$.',
          choices: [
            { text: 'The front of each half and a spare list', why: 'The spare list means no unread item gets written over.', right: true },
            { text: 'Only the last item you took', why: 'It does not say where each half has got to.' },
            { text: 'One position that walks across both halves', why: 'The two halves move at different speeds, so each needs its own.' }
          ],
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
          question: 'The front items are both $27$, one in each half. Which do you take?',
          answer: 'The left one. The rule is: if $a[\\text{left}] \\le a[\\text{right}]$ take left, else take right. ($a$ is the list.)',
          choices: [
            { text: 'The left one', why: 'It came first in the list, so it stays first.', right: true },
            { text: 'Both at once, in either order', why: 'Taking one at a time keeps the rule simple and the order fixed.' },
            { text: 'The right one', why: 'It would jump ahead of an equal item that came earlier.' }
          ],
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
          question: 'One half is used up but the other still has items. And when should splitting stop?',
          answer: 'Copy the leftover items across. Stop splitting when $\\text{low} \\ge \\text{high}$, which means one item or none.',
          choices: [
            { text: 'Copy the leftovers, and stop splitting at one item', why: 'The leftovers are already in order, and one item needs no sorting.', right: true },
            { text: 'Drop the leftovers, and stop splitting at two items', why: 'Items would be lost, and two items can be the wrong way round.' },
            { text: 'Sort the leftovers again, and stop at one item', why: 'They come from a sorted half, so they are already in order.' }
          ],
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
        let asks = 0;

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

            const asked = asks++ < 3;
            const takeLeft = leftVal <= rightVal;

            pushStep({
              say: `Compare ${leftVal} (left) and ${rightVal} (right).`,
              ...(asked && {
                ask: {
                  q: `The front of the left half is ${leftVal} and the front of the right half is ${rightVal}. Which goes into temp next?`,
                  choices: [
                    { text: `Take ${leftVal} from the left half`, why: takeLeft ? (leftVal === rightVal ? 'On a tie the left one goes first.' : `${leftVal} is the smaller one.`) : `${rightVal} is smaller.`, right: takeLeft },
                    { text: `Take ${rightVal} from the right half`, why: !takeLeft ? `${rightVal} is the smaller one.` : leftVal === rightVal ? 'On a tie the left one goes first.' : `${leftVal} is smaller.`, right: !takeLeft },
                    { text: 'Take both now and order them later', why: 'temp has to be filled in order, one item at a time.' }
                  ]
                }
              }),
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
              say: `The right half is used up, so add the rest of the left half to temp.`,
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
              say: `The left half is used up, so add the rest of the right half to temp.`,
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
            say: `Copy temp back into positions ${low} to ${high}. This part is now sorted.`,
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
              say: `Positions ${low} to ${high} hold just one item (${arr[low].val}), so return.`,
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
            say: `Split positions ${low} to ${high} at mid = ${mid}: ${low} to ${mid}, and ${mid + 1} to ${high}.`,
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
    'Writing $\\text{mid} = (\\text{low} + \\text{high}) / 2$ in C++ can go past the largest int for huge positions. $\\text{low} + (\\text{high} - \\text{low}) / 2$ avoids that.',
    'Forgetting the two leftover loops. The items still waiting in one half never reach temp, so they are not copied back properly.',
    'Using $<$ instead of $\\le$. Equal items from the right half then jump ahead of those from the left.',
    'Writing $a[i] = \\text{temp}[i]$ instead of $a[\\text{low} + i] = \\text{temp}[i]$. That writes over the start of the list, not the part being merged.'
  ],
  quiz: [
    {
      q: 'You merge the sorted halves $2, 9$ and $4, 5$. How many times do you compare two front items?',
      choices: [
        { text: '$3$', why: '$2$ with $4$, $9$ with $4$, $9$ with $5$. The $9$ is then copied without a comparison.', right: true },
        { text: '$4$', why: 'The last item has nothing left to be compared with.' },
        { text: '$2$', why: 'After taking $2$ and $4$, the $9$ still has to meet the $5$.' }
      ]
    },
    {
      q: 'You ask merge sort to sort an empty list. What happens with this code?',
      choices: [
        { text: 'It returns at once and the list stays empty', why: 'sortArray checks for an empty list before calling mergeSort.', right: true },
        { text: 'It splits forever', why: 'With nothing to sort, no splitting is started.' },
        { text: 'It reads position $0$ and crashes', why: 'The empty check stops it from reading anything.' }
      ]
    },
    {
      q: 'A red $7$ is in the left half and a blue $7$ in the right half. What is the order after merging?',
      choices: [
        { text: 'Red then blue', why: 'On a tie the left item is taken first.', right: true },
        { text: 'It depends on the other numbers', why: 'The tie rule is the same every time.' },
        { text: 'Blue then red', why: 'That would happen if ties took the right item.' }
      ]
    }
  ],
  history: 'John von Neumann wrote out a merge sort program in 1945 for the EDVAC, a computer that was still being designed. Donald Knuth later studied the manuscript. It is one of the earliest programs written for a computer that stores its program in memory.',
  cost: {
    time: '$O(n \\log n)$',
    timeExplain: 'There are about $\\log_2 n$ levels of halving (how many times $n$ can be halved), and each level merges all $n$ items once.',
    space: '$O(n)$',
    spaceExplain: 'Merging needs a spare list of up to $n$ items. The unfinished calls add only about $\\log_2 n$ more.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/merge-sorting',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sorting/merge-sort-algorithm'
  }
};
