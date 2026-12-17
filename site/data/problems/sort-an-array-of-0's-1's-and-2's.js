import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: "sort-an-array-of-0's-1's-and-2's",
  topic: 'arrays',
  title: "Sort an array of 0's 1's and 2's",
  summary: 'Put a list made only of `0`, `1` and `2` in order, moving the items around inside the same list.',
  defaultInput: [2, 0, 2, 1, 1, 0],
  makeInput() {
    const n = 6 + Math.floor(Math.random() * 3);
    if (Math.random() < 0.12) {
      const v = Math.floor(Math.random() * 3);
      return Array.from({ length: n }, () => v);
    }
    return Array.from({ length: n }, () => Math.floor(Math.random() * 3));
  },
  expected(nums) {
    return [...nums].sort((a, b) => a - b);
  },
  art: {
    // Shows: four contiguous zones on a bar (0s (sage), 1s (blue), unknown (sand), 2s (clay)), with low, mid, high markers
    why:
      box(14, 46, 44, 28, 'sage') +
      box(62, 46, 44, 28, 'blue') +
      box(110, 46, 44, 28, 'sand') +
      box(158, 46, 48, 28, 'clay') +
      label(36, 64, '0 0') +
      label(84, 64, '1 1') +
      label(132, 64, '? ?') +
      label(182, 64, '2 2') +
      dot(62, 34, 'sage', 3.5) +
      dot(110, 34, 'blue', 3.5) +
      dot(154, 34, 'clay', 3.5) +
      label(62, 24, 'low') +
      label(110, 24, 'mid') +
      label(154, 24, 'high') +
      label(110, 108, 'shrink the unknown band'),
    // Shows: a 0 flying left to low and a 2 flying right to high in one sweep
    story:
      box(22, 54, 34, 26, 'sage') +
      box(93, 54, 34, 26, 'sand') +
      box(164, 54, 34, 26, 'clay') +
      label(39, 71, '0s') +
      label(110, 71, 'mid') +
      label(181, 71, '2s') +
      L('M102 48Q70 20 39 48') +
      L('M118 48Q150 20 181 48') +
      travel('M102 48Q70 20 39 48', 'sage', '2.6s') +
      travel('M118 48Q150 20 181 48', 'clay', '2.6s') +
      label(110, 108, '0s go left, 2s go right'),
    // Shows: swapping a 2 at mid with an unknown ? at high, asking whether mid should advance
    guess:
      box(26, 48, 38, 28, 'blue') +
      box(78, 48, 38, 28, 'clay') +
      box(154, 48, 38, 28, 'sand') +
      label(45, 66, '1') +
      label(97, 66, '2') +
      label(173, 66, '?') +
      label(97, 36, 'mid') +
      label(173, 36, 'high') +
      L('M97 82Q135 104 173 82', 'stroke-dasharray="3 3"') +
      label(110, 118, 'after swap: advance mid or stay?')
  },
  cppTest: [
    '#include <vector>',
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  vector<vector<int>> fixed = {',
    '    {},',
    '    {0},',
    '    {1},',
    '    {2},',
    '    {1, 1, 1},',
    '    {2, 0},',
    '    {0, 1, 2},',
    '    {2, 1, 0},',
    '    {2, 0, 2, 1, 1, 0}',
    '  };',
    '  for (auto a : fixed) {',
    '    auto want = a;',
    '    sort(want.begin(), want.end());',
    '    sortZeroOneTwo(a);',
    '    if (a != want) return 1;',
    '  }',
    '  for (int t = 0; t < 150; ++t) {',
    '    int n = rand() % 30;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = rand() % 3;',
    '    auto want = a;',
    '    sort(want.begin(), want.end());',
    '    sortZeroOneTwo(a);',
    '    if (a != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'With only three kinds of item you do not need a full sort. You can push each one to its own side as you walk past it.',
    uses: [
      {
        title: 'Sorting with many repeats',
        detail: 'Quick sort can split a list into smaller than, equal to and bigger than a chosen value in the same way, so repeats cost little.'
      },
      {
        title: 'Three priority levels',
        detail: 'Tasks marked low, medium or high can be grouped inside one list, without a second one.'
      }
    ]
  },
  story: {
    title: 'Four zones',
    text: 'Think of the list as four zones: `0`s on the left, then `1`s, then items nobody has looked at, then `2`s on the right. Every turn takes one item out of the unknown zone. So with $n$ items, the work is over after exactly $n$ turns.'
  },
  guessFirst: {
    question: 'You are tidying red, white and blue marbles in a row, looking at one spot. You find a blue one, so you swap it with a marble at the far end that you have never looked at. What should you do next?',
    choices: [
      'Look at the same spot again',
      [
        'Step on to the next spot',
        'The marble that just arrived has not been checked. It could belong on the left.'
      ],
      [
        'Go back to the start of the row',
        'Everything behind you is already in place.'
      ]
    ],
    correctIndex: 0,
    explanation: 'The marble that came from the far end is unknown. You have to look at it before moving on. In the code, `mid` stays where it is after a swap with `high`.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'count-overwrite',
      name: 'Count and rewrite',
      wasteful: null,
      idea: 'First count how many `0`s, `1`s and `2`s there are. Then write over the list: all the zeros, then all the ones, then all the twos.',
      hasCallStack: false,
      pseudo: [
        'c0 = 0, c1 = 0, c2 = 0',
        'for each x in nums:',
        '  if x == 0: c0 = c0 + 1',
        '  else if x == 1: c1 = c1 + 1',
        '  else: c2 = c2 + 1',
        'i = 0',
        'write c0 zeros, then c1 ones, then c2 twos into nums[i++]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'void sortZeroOneTwo(vector<int>& nums) {',
        '    int c0 = 0, c1 = 0, c2 = 0;',
        '    for (int x : nums) {',
        '        if (x == 0) ++c0;',
        '        else if (x == 1) ++c1;',
        '        else ++c2;',
        '    }',
        '    int i = 0;',
        '    while (c0-- > 0) nums[i++] = 0;',
        '    while (c1-- > 0) nums[i++] = 1;',
        '    while (c2-- > 0) nums[i++] = 2;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'A jar holds only red, white and blue beads and you must line them up by colour. What is the laziest plan that works?',
          answer: 'Count each colour, then lay out that many of each, one colour after another.',
          choices: [
            { text: 'Count each colour, then lay them out', why: 'The three counts are all you need to know.', right: true },
            { text: 'Compare neighbours and swap until nothing moves', why: 'It works, but with only three colours it is far more effort than needed.' },
            { text: 'Move every red bead to the front, one at a time', why: 'That keeps shifting the other beads around.' }
          ],
          code: [
            'count how many 0s, 1s, and 2s exist, then overwrite the array in order'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (counting pass)',
          question: 'What do you do over and over while counting?',
          answer: 'Read the next item `x` and add $1$ to the counter for its value.',
          choices: [
            { text: 'Read the next item and add to its counter', why: 'Each item is looked at once.', right: true },
            { text: 'Read the whole list again for each item', why: 'Every item would be read many times over.' },
            { text: 'Compare the item with the one before it', why: 'Neighbours do not tell you how many of each there are.' }
          ],
          code: [
            'for each x in nums:',
            '  increment counter for x',
            'overwrite nums using the three counts'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The next item is a `2`. What changes?',
          answer: 'Only `c2` grows. `c0` counts zeros, `c1` counts ones and `c2` counts twos.',
          choices: [
            { text: 'All three counters grow', why: 'One item belongs to one colour only.' },
            { text: '`c2` goes up by one', why: 'One more two has been seen.', right: true },
            { text: '`c2` is set to $2$', why: 'The counter counts items. It does not store the value.' }
          ],
          code: [
            'for each x in nums:',
            '  if x == 0: c0 = c0 + 1',
            '  else if x == 1: c1 = c1 + 1',
            '  else: c2 = c2 + 1',
            'overwrite nums using the three counts'
          ],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What must you set up before the two passes?',
          answer: 'Three counters starting at $0$, and a write position `i` starting at $0$.',
          choices: [
            { text: 'Three counters and a write position', why: 'The counters fill up first, then the position walks the list.', right: true },
            { text: 'A second list as long as the first', why: 'You can write straight over the old list.' },
            { text: 'Only one counter', why: 'One total cannot tell the three values apart.' }
          ],
          code: [
            'c0 = 0, c1 = 0, c2 = 0',
            'for each x in nums:',
            '  if x == 0: c0 = c0 + 1',
            '  else if x == 1: c1 = c1 + 1',
            '  else: c2 = c2 + 1',
            'i = 0',
            'overwrite nums using the three counts'
          ],
          added: [0, 5]
        },
        {
          label: '5. The decision (writing back in order)',
          question: 'Counting is done: two zeros, one one, two twos. What do you write?',
          answer: 'The zeros first, then the ones, then the twos, moving `i` on after each write.',
          choices: [
            { text: '`0, 0, 1, 2, 2`', why: 'This is the counts laid out from smallest value to largest.', right: true },
            { text: 'The most common value first', why: 'The order is fixed by the values, not by their counts.' },
            { text: '`2, 1, 2`', why: 'Those are the counts, not the items.' }
          ],
          code: [
            'c0 = 0, c1 = 0, c2 = 0',
            'for each x in nums:',
            '  if x == 0: c0 = c0 + 1',
            '  else if x == 1: c1 = c1 + 1',
            '  else: c2 = c2 + 1',
            'i = 0',
            'write c0 zeros, then c1 ones, then c2 twos into nums[i++]'
          ],
          added: [6]
        },
        {
          label: '6. The edges (empty or missing colors)',
          question: 'There are no ones at all. What happens to the loop that writes ones?',
          answer: 'It runs zero times. With an empty list, all three counts stay $0$ and nothing is written.',
          choices: [
            { text: 'It crashes', why: 'A loop that runs zero times is perfectly fine.' },
            { text: 'It does nothing, and the twos follow', why: 'The write position simply stays put for the next colour.', right: true },
            { text: 'It writes a single `1`', why: 'A count of $0$ means zero writes.' }
          ],
          code: [
            'c0 = 0, c1 = 0, c2 = 0',
            'for each x in nums:',
            '  if x == 0: c0 = c0 + 1',
            '  else if x == 1: c1 = c1 + 1',
            '  else: c2 = c2 + 1',
            'i = 0',
            'write c0 zeros, then c1 ones, then c2 twos into nums[i++]'
          ],
          added: [0, 6]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        let c0 = 0;
        let c1 = 0;
        let c2 = 0;

        steps.push({
          items: snap(),
          say: 'First pass: count the zeros (c0), the ones (c1) and the twos (c2).',
          vars: { n, c0, c1, c2 },
          pseudoLine: 0,
          cppLine: 4,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        let asked = 0;
        for (let i = 0; i < n; i++) {
          const x = arr[i].val;
          if (asked < 3) {
            asked++;
            steps.push({
              items: snap(),
              say: `The item at position ${i} is ${x}.`,
              ask: {
                q: `You read a ${x}. Which counter goes up?`,
                choices: [0, 1, 2].map((v) => ({ text: `c${v}`, why: v === x ? `c${v} counts the ${v}s.` : `c${v} counts the ${v}s, and this is a ${x}.`, right: v === x }))
              },
              vars: { i, c0, c1, c2 },
              pseudoLine: 1,
              cppLine: 5,
              active: [i],
              compare: [],
              swapping: [],
              sorted: [],
              pointers: { i },
              special: {}
            });
          }
          if (x === 0) c0++;
          else if (x === 1) c1++;
          else c2++;
          steps.push({
            items: snap(),
            say: `Count the ${x}. Now c0 = ${c0}, c1 = ${c1}, c2 = ${c2}.`,
            vars: { i, c0, c1, c2 },
            pseudoLine: x === 0 ? 2 : x === 1 ? 3 : 4,
            cppLine: x === 0 ? 6 : x === 1 ? 7 : 8,
            active: [i],
            compare: [],
            swapping: [],
            sorted: [],
            pointers: { i },
            special: {}
          });
        }

        let w = 0;
        const writeVal = (val, count, cppL) => {
          for (let k = 0; k < count; k++) {
            arr[w] = { id: arr[w].id, val };
            steps.push({
              items: snap(),
              say: `Second pass: write ${val} at position ${w}.`,
              vars: { i: w, c0, c1, c2 },
              pseudoLine: 6,
              cppLine: cppL,
              active: [w],
              compare: [],
              swapping: [],
              sorted: Array.from({ length: w + 1 }, (_, idx) => idx),
              pointers: { i: w },
              special: {}
            });
            w++;
          }
        };

        writeVal(0, c0, 11);
        writeVal(1, c1, 12);
        writeVal(2, c2, 13);

        const result = arr.map((it) => it.val);
        steps.push({
          items: snap(),
          say: `Sorted after two passes: [${result.join(', ')}].`,
          vars: { n },
          pseudoLine: 6,
          cppLine: 14,
          active: [],
          compare: [],
          swapping: [],
          sorted: arr.map((_, idx) => idx),
          special: {},
          result
        });
        return steps;
      }
    },
    {
      id: 'three-way-partition',
      name: 'Three pointers (one pass)',
      wasteful: 'Counting and rewriting walks the list twice and writes new values over the old items instead of moving the items.',
      idea: 'Keep three positions: `low` (where the next `0` goes), `mid` (the item being checked) and `high` (where the next `2` goes). A `0` is swapped to `low`, a `1` stays, a `2` is swapped to `high`.',
      hasCallStack: false,
      pseudo: [
        'low = 0, mid = 0, high = n - 1',
        'while mid <= high:',
        '  if nums[mid] == 0:',
        '    swap nums[low] and nums[mid]',
        '    low = low + 1, mid = mid + 1',
        '  else if nums[mid] == 1:',
        '    mid = mid + 1',
        '  else:',
        '    swap nums[mid] and nums[high]',
        '    high = high - 1'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'void sortZeroOneTwo(vector<int>& nums) {',
        '    int low = 0, mid = 0;',
        '    int high = static_cast<int>(nums.size()) - 1;',
        '    while (mid <= high) {',
        '        if (nums[mid] == 0) {',
        '            swap(nums[low], nums[mid]);',
        '            ++low;',
        '            ++mid;',
        '        } else if (nums[mid] == 1) {',
        '            ++mid;',
        '        } else {',
        '            swap(nums[mid], nums[high]);',
        '            --high;',
        '        }',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Can you tidy the three colours in a single walk, only by swapping?',
          answer: 'Yes. Push zeros to the left end and twos to the right end, and the ones are left in the middle.',
          choices: [
            { text: 'Send zeros left and twos right as you go', why: 'Each item is dealt with when you meet it.', right: true },
            { text: 'Walk once for zeros, then again for ones', why: 'That is two walks.' },
            { text: 'Swap any neighbours that are out of order', why: 'One walk of neighbour swaps does not finish the job.' }
          ],
          code: [
            'keep 0s on the left, 1s in the middle, 2s on the right, shrinking the unknown band'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (shrinking unknown band)',
          question: 'When is there still work to do?',
          answer: 'While `mid <= high`, because everything from `mid` to `high` is still unknown.',
          choices: [
            { text: 'While `low < high`', why: '`low` marks where zeros go, not what is still unknown.' },
            { text: 'While `mid` has not passed `high`', why: 'Even a single item left between them is unchecked.', right: true },
            { text: 'While `mid < n`', why: 'Items past `high` are twos that are already in place.' }
          ],
          code: [
            'while mid <= high:',
            '  inspect nums[mid] and place it into its region'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: '`mid` is on a `1`. What should happen?',
          answer: 'A `1` is already in the middle zone, so just move `mid` on. A `0` swaps with `low`, a `2` swaps with `high`.',
          choices: [
            { text: 'Move `mid` on', why: 'Ones belong exactly where `mid` leaves them.', right: true },
            { text: 'Swap it with the item at `low`', why: 'That is the move for a `0`.' },
            { text: 'Swap it with the item at `high`', why: 'That would send a one into the twos.' }
          ],
          code: [
            'while mid <= high:',
            '  if nums[mid] == 0: swap with low, advance low and mid',
            '  else if nums[mid] == 1: advance mid',
            '  else: swap with high, retreat high'
          ],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Where do `low`, `mid` and `high` start?',
          answer: '`low` and `mid` at $0$, `high` at the last position $n - 1$. Every item starts as unknown.',
          choices: [
            { text: '$0$, $0$ and $n - 1$', why: 'All three finished zones start empty.', right: true },
            { text: '$0$, the middle and $n - 1$', why: 'The items before the middle would never be checked.' },
            { text: '$0$, $1$ and $n$', why: 'Position $0$ would be skipped, and position $n$ does not exist.' }
          ],
          code: [
            'low = 0, mid = 0, high = n - 1',
            'while mid <= high:',
            '  if nums[mid] == 0: swap with low, advance low and mid',
            '  else if nums[mid] == 1: advance mid',
            '  else: swap with high, retreat high'
          ],
          added: [0]
        },
        {
          label: '5. The decision (why mid advances on 0 but NOT on 2)',
          question: 'After a swap with `low`, `mid` moves on. After a swap with `high`, it stays. Why the difference?',
          answer: 'The item from `low` has been looked at already. The item from `high` has not.',
          choices: [
            { text: 'Moving `mid` would make `high` wrong', why: '`high` is moved back on its own.' },
            { text: 'Only the item from `high` is still unknown', why: 'An unknown item must be checked before `mid` moves.', right: true },
            { text: 'Zeros matter more than twos', why: 'The rule is about what is already known.' }
          ],
          code: [
            'low = 0, mid = 0, high = n - 1',
            'while mid <= high:',
            '  if nums[mid] == 0:',
            '    swap nums[low] and nums[mid]',
            '    low = low + 1, mid = mid + 1',
            '  else if nums[mid] == 1:',
            '    mid = mid + 1',
            '  else:',
            '    swap nums[mid] and nums[high]',
            '    high = high - 1'
          ],
          added: [2, 3, 4, 5, 6, 7, 8, 9]
        },
        {
          label: '6. The edges (empty, single element, mid == high)',
          question: '`mid` and `high` point at the same item. Should the loop run once more?',
          answer: 'Yes. That item is still unknown. With an empty list `high` is $-1$, so the loop never runs.',
          choices: [
            { text: 'Yes, that item has not been checked', why: 'That is why the test is `mid <= high`.', right: true },
            { text: 'No, the list must be done by now', why: 'If that item is a `0`, it still has to move left.' },
            { text: 'Only if the item is a `2`', why: 'You cannot know what it is until you check it.' }
          ],
          code: [
            'low = 0, mid = 0, high = n - 1',
            'while mid <= high:',
            '  if nums[mid] == 0:',
            '    swap nums[low] and nums[mid]',
            '    low = low + 1, mid = mid + 1',
            '  else if nums[mid] == 1:',
            '    mid = mid + 1',
            '  else:',
            '    swap nums[mid] and nums[high]',
            '    high = high - 1'
          ],
          added: [1]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        let low = 0;
        let mid = 0;
        let high = n - 1;

        const placedIndices = () => {
          const out = [];
          for (let k = 0; k < low; k++) out.push(k);
          for (let k = high + 1; k < n; k++) out.push(k);
          return out;
        };

        steps.push({
          items: snap(),
          say: `Start with low = 0, mid = 0 and high = ${high}. Everything from mid to high is still unknown.`,
          vars: { low, mid, high },
          pseudoLine: 0,
          cppLine: [5, 6],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          pointers: n > 0 ? { low, mid, high } : {},
          special: {}
        });

        let asked = 0;
        while (mid <= high) {
          const x = arr[mid].val;
          if (asked < 3) {
            asked++;
            steps.push({
              items: snap(),
              say: `mid is at position ${mid} and sees a ${x}.`,
              ask: {
                q: `mid sees a ${x}. What should happen?`,
                choices: [
                  { text: 'Just move mid on', why: x === 1 ? 'A 1 already belongs in the middle.' : `A ${x} does not belong in the middle zone.`, right: x === 1 },
                  { text: 'Swap it with the item at high', why: x === 2 ? 'Twos belong at the right end.' : `Only a 2 goes to the right end.`, right: x === 2 },
                  { text: 'Swap it with the item at low', why: x === 0 ? 'Zeros belong at the left end.' : `Only a 0 goes to the left end.`, right: x === 0 }
                ]
              },
              vars: { low, mid, high },
              pseudoLine: 1,
              cppLine: 7,
              active: [mid],
              compare: [],
              swapping: [],
              sorted: placedIndices(),
              pointers: { low, mid, high },
              special: {}
            });
          }
          if (x === 0) {
            const tmp = arr[low];
            arr[low] = arr[mid];
            arr[mid] = tmp;
            steps.push({
              items: snap(),
              say: `It is a 0: swap it to position low (${low}), then move low and mid on.`,
              vars: { low, mid, high },
              pseudoLine: [2, 3, 4],
              cppLine: [8, 9, 10, 11],
              active: [low, mid],
              compare: [],
              swapping: low !== mid ? [low, mid] : [],
              sorted: placedIndices(),
              pointers: { low, mid, high },
              special: {}
            });
            low++;
            mid++;
          } else if (x === 1) {
            steps.push({
              items: snap(),
              say: `It is a 1: it is already in the middle. Move mid on.`,
              vars: { low, mid, high },
              pseudoLine: [5, 6],
              cppLine: [12, 13],
              active: [mid],
              compare: [],
              swapping: [],
              sorted: placedIndices(),
              pointers: { low, mid, high },
              special: {}
            });
            mid++;
          } else {
            const tmp = arr[mid];
            arr[mid] = arr[high];
            arr[high] = tmp;
            steps.push({
              items: snap(),
              say: `It is a 2: swap it to position high (${high}) and move high back. mid stays, to check the new item.`,
              vars: { low, mid, high },
              pseudoLine: [7, 8, 9],
              cppLine: [14, 15, 16],
              active: [mid, high],
              compare: [],
              swapping: mid !== high ? [mid, high] : [],
              sorted: placedIndices(),
              pointers: { low, mid, high },
              special: {}
            });
            high--;
          }
        }

        const result = arr.map((it) => it.val);
        steps.push({
          items: snap(),
          say: `Nothing is unknown any more. Sorted in one pass: [${result.join(', ')}].`,
          vars: { low, mid, high },
          pseudoLine: 1,
          cppLine: 19,
          active: [],
          compare: [],
          swapping: [],
          sorted: arr.map((_, idx) => idx),
          special: {},
          result
        });
        return steps;
      }
    }
  ],
  slips: [
    'Moving `mid` on after swapping a `2` to the end. The item that just arrived is never checked.',
    'Writing `while (mid < high)` instead of `mid <= high`, so the last unknown item is never checked.',
    'Using an unsigned type such as `size_t` for `high`. On an empty list `high` has to be $-1$.'
  ],
  quiz: [
    {
      q: '`mid` is looking at a `2`. You swap it with the item at `high`, and a `0` arrives. What happens on the next turn?',
      choices: [
        { text: 'The `0` is swapped back to the right', why: 'A `0` belongs on the left.' },
        { text: 'The `0` is swapped over to the left side', why: '`mid` is still on it, so it goes to `low`.', right: true },
        { text: 'The `0` is skipped', why: '`mid` did not move, so the new item gets looked at.' }
      ]
    },
    {
      q: 'The list is `[1, 1, 1]`. How many swaps does the one-pass method make?',
      choices: [
        { text: 'None', why: 'Only `0`s and `2`s are ever swapped.', right: true },
        { text: 'Three', why: 'A `1` is already where it belongs, so `mid` just walks on.' },
        { text: 'One', why: 'Every item is already in place.' }
      ]
    },
    {
      q: 'A friend writes `while (mid < high)`. What do they get for `[1, 0]`?',
      choices: [
        { text: '`[1, 0]`, still out of order', why: 'After the `1`, `mid` equals `high`, so the loop ends before the `0` is checked.', right: true },
        { text: '`[0, 1]`, as it should be', why: 'The last item is never looked at.' },
        { text: 'A loop that never ends', why: '`mid` moves up once and the condition becomes false.' }
      ]
    }
  ],
  history: 'Edsger Dijkstra made this puzzle famous as the Dutch national flag problem, in his 1976 book A Discipline of Programming. The three colours of the flag, red, white and blue, play the part of $0$, $1$ and $2$.',
  cost: {
    time: '$O(n)$',
    timeExplain: '$n$ is the number of items. Every turn either moves `mid` on or moves `high` back, so there are at most $n$ turns.',
    space: '$O(1)$',
    spaceExplain: 'You only keep the three positions `low`, `mid` and `high`.'
  },
  links: {
    practice: "https://takeuforward.org/practice/dsa/sort-an-array-of-0's-1's-and-2's",
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/sort-array-0s-1s-2s'
  }
};
