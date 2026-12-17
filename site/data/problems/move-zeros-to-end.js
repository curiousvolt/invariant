import { L, box, dot, travel, label } from '../../js/art.js';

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
  slug: 'move-zeros-to-end',
  topic: 'arrays',
  title: 'Move Zeros to End',
  summary: 'Move every 0 to the back of the list, in the same list, without changing the order of the other values.',
  defaultNumbers: [0, 1, 0, 3, 12, 0, 5],
  makeInput() {
    const n = 6 + Math.floor(Math.random() * 2);
    return Array.from({ length: n }, () =>
      Math.random() < 0.36 ? 0 : 1 + Math.floor(Math.random() * 25)
    );
  },
  expected(input) {
    return [...input.filter((x) => x !== 0), ...input.filter((x) => x === 0)];
  },
  art: {
    // Shows: scattered sage non-zero blocks sliding left into a contiguous prefix while zeros collect on the right
    why:
      box(16, 48, 26, 30, 'sage') +
      box(46, 48, 26, 30, 'sage') +
      box(76, 48, 26, 30, 'sage') +
      box(106, 48, 26, 30, 'sage') +
      box(142, 48, 26, 30, 'clay') +
      box(172, 48, 26, 30, 'clay') +
      L('M137 36V90', 'stroke-dasharray="4 3"') +
      label(74, 28, 'keep order') +
      label(170, 28, 'zeros'),
    // Shows: a write pointer j and read pointer i scanning left to right, compacting live items
    story:
      box(20, 48, 30, 30, 'sage') +
      box(56, 48, 30, 30, 'sage') +
      box(92, 48, 30, 30, 'clay') +
      box(128, 48, 30, 30, 'sage') +
      box(164, 48, 30, 30, 'clay') +
      L('M143 42Q125 22 107 42') +
      travel('M143 42Q125 22 107 42', 'sage', '2.8s') +
      label(107, 96, 'j') +
      label(143, 96, 'i') +
      label(110, 116, 'in-place compaction'),
    // Shows: two opposite-end pointers swapping 0 at left with 3 at right, with a ? order warning
    guess:
      box(18, 48, 28, 28, 'clay') +
      box(52, 48, 28, 28, 'sand') +
      box(86, 48, 28, 28, 'sand') +
      box(120, 48, 28, 28, 'clay') +
      box(154, 48, 28, 28, 'sage') +
      L('M32 42Q98 14 168 42') +
      L('M168 82Q98 108 32 82') +
      label(32, 66, '0') +
      label(168, 66, '3') +
      label(110, 118, 'opposite pointers -> ?')
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    vector<int> res;',
    '    for (int x : a) if (x != 0) res.push_back(x);',
    '    while (res.size() < a.size()) res.push_back(0);',
    '    return res;',
    '  };',
    '  vector<vector<int>> fixed = {{}, {0}, {5}, {0, 0, 0}, {1, 2, 3}, {0, 1, 0, 3, 12, 0, 5}};',
    '  for (auto a : fixed) {',
    '    auto want = ref(a);',
    '    moveZeroes(a);',
    '    if (a != want) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    vector<int> a(rand() % 35);',
    '    for (int& x : a) x = (rand() % 3 == 0) ? 0 : (rand() % 30 - 15);',
    '    auto want = ref(a);',
    '    moveZeroes(a);',
    '    if (a != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Sliding the items you want to keep to the front, in order, is how you filter a list without making a new one.',
    uses: [
      {
        title: 'Tidying memory',
        detail: 'Some memory cleaners slide the objects still in use together, leaving one free block at the end.'
      },
      {
        title: 'Removing blanks',
        detail: 'You can squeeze empty entries out of a fixed-size list without building a second one.'
      }
    ]
  },
  story: {
    title: 'Splitting without shuffling',
    text: 'Splitting a list into two groups while keeping the order inside each group is called a stable partition. C++ has `std::stable_partition` for it. Here the groups are the non-zeros and the zeros. A non-zero is only ever swapped past zeros, so it never overtakes another non-zero.'
  },
  guessFirst: {
    question: 'You try `[0, 1, 2, 0, 3]` with one marker at each end, swapping a zero on the left with a number on the right. What do you get?',
    choices: [
      '`[1, 2, 3, 0, 0]`',
      '`[3, 1, 2, 0, 0]`',
      '`[1, 0, 2, 3, 0]`'
    ],
    correctIndex: 1,
    explanation: 'The `0` at the front swaps with the `3` at the back, so `3` jumps ahead of `1` and `2`. The zeros do reach the end, but the order is broken.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'temp-array',
      name: 'Temp array',
      wasteful: null,
      idea: 'Copy the non-zero values into a spare list, write them back at the front, and fill the rest with 0.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'temp = empty list',
        'for each x in nums:',
        '  if x != 0: append x to temp',
        'for i from 0 to length(temp) - 1:',
        '  nums[i] = temp[i]',
        'for i from length(temp) to n - 1:',
        '  nums[i] = 0'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'void moveZeroes(vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    vector<int> temp;',
        '    for (int x : nums) {',
        '        if (x != 0) temp.push_back(x);',
        '    }',
        '    int k = static_cast<int>(temp.size());',
        '    for (int i = 0; i < k; ++i) {',
        '        nums[i] = temp[i];',
        '    }',
        '    for (int i = k; i < n; ++i) {',
        '        nums[i] = 0;',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You have a row of marbles and empty spots, and a spare tray. How do you push all the empty spots to the end?',
          answer: 'Collect the non-zeros in order on the tray, put them back at the front, and fill the rest with zeros.',
          choices: [
            { text: 'Lift the marbles onto the tray, lay them back from the front', why: 'Their order is kept and the gaps are all left at the end.', right: true },
            { text: 'Put the empty spots on the tray instead', why: 'The marbles would still be spread out.' },
            { text: 'Sort the whole row from small to big', why: 'Sorting puts the zeros first and changes the order of the others.' }
          ],
          code: [
            'collect non-zeros into temp, write temp to front, fill rest with 0'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (three loops)',
          question: 'How many loops does this need?',
          answer: 'Three: one to collect, one to write back, one to fill with `0`.',
          choices: [
            { text: 'Three: collect, write back, fill', why: 'Each job is a simple walk.', right: true },
            { text: 'One loop that swaps the ends', why: 'Swapping from the ends breaks the order.' },
            { text: 'One loop for each zero found', why: 'That could go over the list many times.' }
          ],
          code: [
            'for each x in nums:',
            '  keep x if non-zero',
            'for each index i in the front part:',
            '  write saved item into nums[i]',
            'for each index i in the tail:',
            '  write 0 into nums[i]'
          ],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What gets written in the second and third loops?',
          answer: 'The second does `nums[i] = temp[i]`. The third does `nums[i] = 0`.',
          choices: [
            { text: 'Saved values, then zeros', why: 'The front gets the kept values and the tail gets `0`.', right: true },
            { text: 'Saved values, then old values', why: 'The old values in the tail are leftovers that must be cleared.' },
            { text: 'Zeros, then saved values', why: 'The zeros would end up at the front.' }
          ],
          code: [
            'for each x in nums:',
            '  keep x if non-zero',
            'for each index i in the front part:',
            '  nums[i] = temp[i]',
            'for each index i in the tail:',
            '  nums[i] = 0'
          ],
          added: [3, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you set up before the first loop?',
          answer: 'An empty list `temp`, so values can be added in their original order.',
          choices: [
            { text: 'An empty spare list', why: 'Adding at its end keeps the order.', right: true },
            { text: 'A count of the zeros only', why: 'A count does not remember the other values.' },
            { text: 'A copy of the whole list', why: 'The zeros would be in the copy too.' }
          ],
          code: [
            'temp = empty list',
            'for each x in nums:',
            '  keep x if non-zero',
            'for each index i in the front part:',
            '  nums[i] = temp[i]',
            'for each index i in the tail:',
            '  nums[i] = 0'
          ],
          added: [0]
        },
        {
          label: '5. The decision (condition)',
          question: 'Which values go into `temp`?',
          answer: 'Only those with `x != 0`, meaning not equal to zero.',
          choices: [
            { text: 'Every value that is not zero', why: 'Those are exactly the items to keep at the front.', right: true },
            { text: 'Only values bigger than $0$', why: 'A negative number is not zero and would be lost.' },
            { text: 'Every value, zeros as well', why: 'Writing it back would recreate the same list.' }
          ],
          code: [
            'temp = empty list',
            'for each x in nums:',
            '  if x != 0: append x to temp',
            'for each index i in the front part:',
            '  nums[i] = temp[i]',
            'for each index i in the tail:',
            '  nums[i] = 0'
          ],
          added: [2]
        },
        {
          label: '6. The edges (bounds & all-zero / no-zero)',
          question: 'Where does the front end and the tail begin, and what if every item is $0$ or none is?',
          answer: 'Write `temp` at positions `0` to `length(temp) - 1`, then zeros up to `n - 1`. One of the loops may simply run zero times.',
          choices: [
            { text: 'Zeros begin at `length(temp)`', why: 'One loop may have nothing to do, which is fine.', right: true },
            { text: 'Zeros begin at `length(temp) + 1`', why: 'That leaves one slot with an old value.' },
            { text: 'Both cases need their own special code', why: 'A loop with an empty range already does nothing.' }
          ],
          code: [
            'temp = empty list',
            'for each x in nums:',
            '  if x != 0: append x to temp',
            'for i from 0 to length(temp) - 1:',
            '  nums[i] = temp[i]',
            'for i from length(temp) to n - 1:',
            '  nums[i] = 0'
          ],
          added: [3, 5]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const look = asker(steps, () => ({ items: snap(), active: [], sorted: [] }));

        const nonZeros = [];
        const zeros = [];
        steps.push({
          items: snap(),
          say: `Start with ${n} numbers. First collect the non-zero values into temp.`,
          vars: { n },
          pseudoLine: 0,
          cppLine: 5,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n; i++) {
          look(
            `You are at position ${i} and it holds ${arr[i].val}. What do you do with temp?`,
            [
              pick('Leave it out of temp', arr[i].val === 0, 'Zeros are added back at the end.', 'This value must be kept.'),
              pick(`Add ${arr[i].val} to temp`, arr[i].val !== 0, 'It is not zero, so it is kept in order.', 'Only non-zero values are collected.'),
              pick('Stop reading here', false, '', 'There may be more values further on.')
            ],
            'Collecting the values to keep.',
            { vars: { n, i, tempLen: nonZeros.length }, active: [i], pointers: { i } }
          );
          if (arr[i].val !== 0) {
            nonZeros.push(arr[i]);
            steps.push({
              items: snap(),
              say: `${arr[i].val} is not zero, so add it to temp.`,
              vars: { n, i, tempLen: nonZeros.length },
              pseudoLine: 2,
              cppLine: 7,
              active: [i],
              compare: [],
              swapping: [],
              sorted: [],
              special: { [i]: 'keep' },
              pointers: { i }
            });
          } else {
            zeros.push(arr[i]);
          }
        }

        for (let i = 0; i < nonZeros.length; i++) {
          arr[i] = { id: arr[i].id, val: nonZeros[i].val };
          steps.push({
            items: snap(),
            say: `Write ${arr[i].val} back at position ${i}.`,
            vars: { n, i },
            pseudoLine: 4,
            cppLine: 11,
            active: [i],
            compare: [],
            swapping: [],
            sorted: Array.from({ length: i + 1 }, (_, k) => k),
            special: {}
          });
        }

        for (let i = nonZeros.length; i < n; i++) {
          arr[i] = { id: arr[i].id, val: 0 };
          steps.push({
            items: snap(),
            say: `Put a 0 at position ${i}.`,
            vars: { n, i },
            pseudoLine: 6,
            cppLine: 14,
            active: [i],
            compare: [],
            swapping: [],
            sorted: Array.from({ length: i + 1 }, (_, k) => k),
            special: { [i]: 'zero' }
          });
        }

        steps.push({
          items: snap(),
          say: 'All zeros moved to the end.',
          vars: { n },
          pseudoLine: 6,
          cppLine: 15,
          active: [],
          compare: [],
          swapping: [],
          sorted: Array.from({ length: n }, (_, k) => k),
          special: {},
          result: arr.map((it) => it.val)
        });

        return steps;
      }
    },
    {
      id: 'two-pointers',
      name: 'Two pointers',
      wasteful: 'The spare list takes extra memory that can be as large as the list itself.',
      idea: 'Keep `j` at the next front slot to fill. Walk `i` along the list, and swap every non-zero value into slot `j`.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'j = 0',
        'for i from 0 to n - 1:',
        '  if nums[i] != 0:',
        '    swap nums[i] and nums[j]',
        '    j = j + 1'
      ],
      cpp: [
        '#include <vector>',
        '#include <utility>',
        'using namespace std;',
        '',
        'void moveZeroes(vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    int j = 0;',
        '    for (int i = 0; i < n; ++i) {',
        '        if (nums[i] != 0) {',
        '            swap(nums[i], nums[j]);',
        '            ++j;',
        '        }',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'No spare tray this time. How can you still gather the marbles at the front?',
          answer: 'Keep a finger `j` on the next front slot, and swap each marble you find into it.',
          choices: [
            { text: 'Swap each marble into the next free front slot', why: 'Marbles arrive in order, so their order is kept.', right: true },
            { text: 'Shift the whole row every time you see a gap', why: 'That moves the same items again and again.' },
            { text: 'Swap the first gap with the last marble', why: 'The last marble jumps ahead of the ones between.' }
          ],
          code: [
            'keep a write pointer j; swap each non-zero item into j and advance j'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which position marker walks over every item?',
          answer: 'A reading marker `i`, going from left to right.',
          choices: [
            { text: 'The reading marker `i`', why: 'It must see every item once.', right: true },
            { text: 'A marker starting from each end', why: 'Coming from the end breaks the order.' },
            { text: 'The writing marker `j`', why: '`j` only moves when a non-zero value is placed.' }
          ],
          code: [
            'for each index i in nums:',
            '  handle nums[i]'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: '`i` lands on a non-zero value. Which two things happen?',
          answer: 'Swap `nums[i]` with `nums[j]`, then move `j` one step right.',
          choices: [
            { text: 'Swap it into slot `j`, then advance `j`', why: 'The next non-zero value will land just after it.', right: true },
            { text: 'Swap it into slot `j` and leave `j` there', why: 'The next value would push this one out again.' },
            { text: 'Move `j` first, then swap', why: 'Slot `j` is skipped, so a zero is left in front.' }
          ],
          code: [
            'for each index i in nums:',
            '  if nums[i] is non-zero: swap nums[i] with nums[j] and move j right'
          ],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Where does `j` start, and what do you know about the items before it?',
          answer: 'Start `j = 0`. Everything before `j` is non-zero and in its old order.',
          choices: [
            { text: 'At $0$, with only kept values before it', why: 'That stays true after every step.', right: true },
            { text: 'At $1$, past the first item', why: 'Slot $0$ would never be filled.' },
            { text: 'At the end, with the zeros before it', why: 'Then values would be swapped to the back.' }
          ],
          code: [
            'j = 0',
            'for each index i in nums:',
            '  if nums[i] is non-zero: swap nums[i] with nums[j] and move j right'
          ],
          added: [0]
        },
        {
          label: '5. The decision (condition)',
          question: 'What happens when `nums[i]` is $0$?',
          answer: 'Nothing is swapped and `j` stays where it is. Only a non-zero value is swapped and moves `j`.',
          choices: [
            { text: 'Leave `j` where it is', why: 'It waits on the first gap for the next non-zero value.', right: true },
            { text: 'Swap it forward into `j`', why: 'That brings a zero towards the front.' },
            { text: 'Move `j` along with `i`', why: '`j` would pass the gap and leave a zero in front.' }
          ],
          code: [
            'j = 0',
            'for each index i in nums:',
            '  if nums[i] != 0:',
            '    swap nums[i] and nums[j]',
            '    j = j + 1'
          ],
          added: [2, 3, 4]
        },
        {
          label: '6. The edges (bounds & empty or no-zero input)',
          question: 'The list starts with $[5, 7]$, so `i` and `j` are equal at first. Is that a problem? And an empty list?',
          answer: 'No. Swapping a slot with itself changes nothing, and on an empty list the loop does not run.',
          choices: [
            { text: 'Both are harmless', why: 'A self-swap does nothing and an empty range is skipped.', right: true },
            { text: 'The empty list reads past the end', why: 'The loop from $0$ to $-1$ has no turns.' },
            { text: 'The self-swap loses a value', why: 'Swapping an item with itself leaves it in place.' }
          ],
          code: [
            'j = 0',
            'for i from 0 to n - 1:',
            '  if nums[i] != 0:',
            '    swap nums[i] and nums[j]',
            '    j = j + 1'
          ],
          added: [1]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const look = asker(steps, () => ({ items: snap(), active: [], sorted: [] }));

        let j = 0;
        steps.push({
          items: snap(),
          say: 'Start with j = 0, the next front slot to fill.',
          vars: { n, j },
          pseudoLine: 0,
          cppLine: 6,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          pointers: n > 0 ? { j: 0 } : {}
        });

        for (let i = 0; i < n; i++) {
          const nz = arr[i].val !== 0;
          look(
            `i reads ${arr[i].val} and j is at position ${j}. What now?`,
            [
              pick('Swap it into slot j, then move j', nz, 'It is not zero, so it takes the next front slot.', 'A zero should not be moved forward.'),
              pick('Leave j where it is', !nz, 'j waits for the next non-zero value.', 'The value has to be placed and j moved on.'),
              pick('Swap it to the very end', false, '', 'Moving items to the end upsets the order.')
            ],
            `Read position ${i}.`,
            { vars: { n, i, j }, active: [i], pointers: { j, i } }
          );
          steps.push({
            items: snap(),
            say: nz
              ? `${arr[i].val} is not zero. ${i !== j ? `Swap it with the ${arr[j].val} at position ${j}, then move j.` : 'It is already in slot j, so just move j.'}`
              : `This is a 0. j stays at ${j} and i moves on.`,
            vars: { n, i, j },
            pseudoLine: 2,
            cppLine: 8,
            active: [i],
            compare: [],
            swapping: [],
            sorted: [],
            special: {},
            pointers: { j, i }
          });

          if (nz) {
            if (i !== j) {
              const tmp = arr[i];
              arr[i] = arr[j];
              arr[j] = tmp;
              steps.push({
                items: snap(),
                say: `Positions ${i} and ${j} have swapped.`,
                vars: { n, i, j },
                pseudoLine: 3,
                cppLine: 9,
                active: [],
                compare: [],
                swapping: [i, j],
                sorted: [],
                special: {},
                pointers: { j, i }
              });
            }
            j++;
          }
        }

        steps.push({
          items: snap(),
          say: `Done! All ${j} non-zero items sit at the front in order, with ${n - j} zero(s) at the end.`,
          vars: { n, j },
          pseudoLine: 1,
          cppLine: 7,
          active: [],
          compare: [],
          swapping: [],
          sorted: Array.from({ length: n }, (_, k) => k),
          special: {},
          result: arr.map((it) => it.val)
        });

        return steps;
      }
    }
  ],
  slips: [
    'Swapping from opposite ends, which changes the order of the non-zero values.',
    'Moving `j` even when `nums[i]` is $0$, which leaves zeros near the front.'
  ],
  quiz: [
    {
      q: 'What should $[0, -2, 0, 5]$ become?',
      choices: [
        {
          text: '$[-2, 5, 0, 0]$',
          why: '$-2$ is not zero, and it stays ahead of $5$.',
          right: true
        },
        {
          text: '$[5, -2, 0, 0]$',
          why: 'The non-zero values must keep their old order.'
        },
        {
          text: '$[-2, 0, 0, 5]$',
          why: 'Both zeros have to be at the very end.'
        }
      ]
    },
    {
      q: 'The list has no zeros at all, $[4, 1, 3]$. What happens with the two-marker method?',
      choices: [
        {
          text: 'Nothing changes',
          why: '`i` and `j` stay equal, so every item swaps with itself.',
          right: true
        },
        {
          text: 'The order gets reversed',
          why: 'Each swap is of a slot with itself.'
        },
        {
          text: 'The first item is lost',
          why: 'Swaps never throw a value away.'
        }
      ]
    },
    {
      q: 'Someone moves `j` on every turn, even when `nums[i]` is $0$. What happens to $[0, 1]$?',
      choices: [
        {
          text: 'It stays $[0, 1]$',
          why: '`i` and `j` are both $1$, so the $1$ swaps with itself.',
          right: true
        },
        {
          text: 'It becomes $[0, 0]$',
          why: 'A swap never creates a new zero.'
        },
        {
          text: 'It becomes $[1, 0]$',
          why: '`j` has already passed slot $0$ when the $1$ is found.'
        }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each of the $n$ items is read once, and there is at most one swap per turn.',
    space: '$O(1)$',
    spaceExplain: 'The two-marker way keeps only `i` and `j`. The spare-list way needs up to $O(n)$ extra.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/move-zeros-to-end',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/move-zeros-to-the-end-of-an-array'
  }
};
