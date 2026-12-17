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
  slug: 'left-rotate-array',
  topic: 'arrays',
  title: 'Left Rotate Array by K Places',
  summary: 'Move every item $k$ places to the left in the same list, with the items that fall off the front joining the back.',
  defaultInput: {
    nums: [10, 20, 30, 40, 50, 60],
    k: 2
  },
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 2);
    const nums = Array.from({ length: n }, () => 2 + Math.floor(Math.random() * 48));
    const k = 1 + Math.floor(Math.random() * 8);
    return { nums, k };
  },
  expected(input) {
    const { nums, k } = input;
    const n = nums.length;
    if (n === 0) return [];
    const shift = ((k % n) + n) % n;
    return [...nums.slice(shift), ...nums.slice(0, shift)];
  },
  art: {
    // Shows: two blocks A and B swapping places in place via a dotted split line
    why:
      box(18, 48, 56, 32, 'clay') +
      box(82, 48, 120, 32, 'sage') +
      L('M78 36V92', 'stroke-dasharray="4 3"') +
      L('M46 42Q110 14 168 42') +
      L('M142 86Q90 112 46 86') +
      travel('M46 42Q110 14 168 42', 'clay', '3.2s') +
      label(46, 68, 'first k') +
      label(142, 68, 'rest'),
    // Shows: two small flip arcs under blocks A and B, followed by one big flip arc over the whole row
    story:
      box(20, 50, 52, 28, 'clay') +
      box(80, 50, 120, 28, 'sage') +
      L('M24 44Q46 28 68 44') +
      L('M84 44Q140 24 196 44') +
      L('M20 88Q110 118 200 88') +
      travel('M20 88Q110 118 200 88', 'blue', '3.4s') +
      label(110, 120, 'flip parts, then flip whole'),
    // Shows: full-array flip first, then two half flips, ending at a ? box
    guess:
      box(20, 48, 130, 30, 'sand') +
      L('M20 40Q85 16 150 40') +
      L('M24 86Q46 102 68 86') +
      L('M78 86Q114 104 148 86') +
      L('M156 63H172') +
      box(176, 46, 32, 34, 'clay') +
      label(192, 67, '?') +
      label(85, 118, 'whole flip first -> ?')
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](vector<int> a, int k) {',
    '    int n = (int)a.size();',
    '    if (n <= 1) return a;',
    '    k %= n;',
    '    vector<int> res;',
    '    for (int i = k; i < n; ++i) res.push_back(a[i]);',
    '    for (int i = 0; i < k; ++i) res.push_back(a[i]);',
    '    return res;',
    '  };',
    '  vector<pair<vector<int>, int>> fixed = {',
    '    {{}, 3}, {{5}, 4}, {{1, 2}, 1}, {{1, 2}, 2}, {{10, 20, 30, 40, 50, 60}, 2}, {{1, 2, 3, 4}, 10}',
    '  };',
    '  for (auto [a, k] : fixed) {',
    '    auto want = ref(a, k);',
    '    rotateArray(a, k);',
    '    if (a != want) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    vector<int> a(rand() % 35);',
    '    for (int& x : a) x = rand() % 100 - 20;',
    '    int k = rand() % 60;',
    '    auto want = ref(a, k);',
    '    rotateArray(a, k);',
    '    if (a != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Swapping two neighbouring blocks of different sizes without a second list is useful in many places.',
    uses: [
      {
        title: 'Moving lines in an editor',
        detail: 'Dragging a group of lines down past some others is a rotation of the group and the lines it passes.'
      },
      {
        title: 'Reordering a playlist',
        detail: 'Moving the first few songs to the end keeps both groups in their own order.'
      }
    ]
  },
  story: {
    title: 'Turn your hands',
    text: 'Call the front $k$ items A and the rest B. You want B then A. Flip A on its own, flip B on its own, then flip everything. The last flip puts B first and turns both blocks the right way round again.'
  },
  guessFirst: {
    question: 'To rotate `[1, 2, 3, 4, 5, 6]` left by $2$ you flip the first two, flip the last four, then flip everything. What if you flip everything **first**, then do the other two flips?',
    choices: [
      'The same left rotation by $2$',
      'A right rotation by $2$',
      'The original list again'
    ],
    correctIndex: 1,
    explanation: 'Flipping everything gives `[6, 5, 4, 3, 2, 1]`. Flipping the first two and the last four then gives `[5, 6, 1, 2, 3, 4]`, where the last two items have moved to the front.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'repeat-one',
      name: 'Repeat by 1',
      wasteful: null,
      idea: 'Cut $k$ down to the remainder after dividing by the length $n$, written $k \\bmod n$. Then rotate left by one, that many times.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'n = length of nums',
        'if n <= 1: return',
        'k = k mod n',
        'repeat k times:',
        '  first = nums[0]',
        '  for i from 1 to n - 1: nums[i - 1] = nums[i]',
        '  nums[n - 1] = first'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'void rotateArray(vector<int>& nums, int k) {',
        '    int n = static_cast<int>(nums.size());',
        '    if (n <= 1) return;',
        '    k %= n;',
        '    for (int step = 0; step < k; ++step) {',
        '        int first = nums[0];',
        '        for (int i = 1; i < n; ++i) {',
        '            nums[i - 1] = nums[i];',
        '        }',
        '        nums[n - 1] = first;',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You already know how to rotate left by one. How can that alone rotate by $k$ places?',
          answer: 'Do the one-place rotation $k$ times in a row.',
          choices: [
            { text: 'Do it once and jump by $k$', why: 'One round of the old method only moves one place.' },
            { text: 'Do the one-place move $k$ times', why: 'Each round moves everything one more place.', right: true },
            { text: 'Do it once for every item', why: 'The number of rounds depends on $k$, not on the length.' }
          ],
          code: [
            'repeat (rotate left by 1) k times'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (outer loop)',
          question: 'Which loop sits on the outside?',
          answer: 'A loop that runs $k$ times, with one left move by one in each round.',
          choices: [
            { text: 'A loop over the first $k$ items', why: 'Each round still has to move every item.' },
            { text: 'A loop that runs $n$ times', why: 'A full $n$ rounds brings the list back to where it started.' },
            { text: 'A loop that runs $k$ rounds', why: 'One round for each place you want to move.', right: true }
          ],
          code: [
            'repeat k times:',
            '  rotate nums left by 1'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat (inner loop)',
          question: 'Inside one round, what happens to the items from position $1$ to $n - 1$?',
          answer: 'Each moves one place left: `nums[i - 1] = nums[i]`.',
          choices: [
            { text: 'Each moves one place left', why: 'The repeated rounds build up to $k$ places.', right: true },
            { text: 'Each swaps with the last item', why: 'That scrambles the order.' },
            { text: 'Each moves $k$ places left', why: 'Then the rounds together would move them far too much.' }
          ],
          code: [
            'repeat k times:',
            '  save first item',
            '  for i from 1 to n - 1: nums[i - 1] = nums[i]',
            '  place saved item at the end'
          ],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'The front item will be overwritten in every round. What do you keep?',
          answer: 'The length `n`, and in each round `first = nums[0]`.',
          choices: [
            { text: 'Save the front item once per round', why: 'Each round has its own front item that must wrap to the end.', right: true },
            { text: 'Save the front item before round one only', why: 'Later rounds have a different item at the front.' },
            { text: 'Save all $k$ front items at once', why: 'That is a different method that needs a second list.' }
          ],
          code: [
            'n = length of nums',
            'repeat k times:',
            '  first = nums[0]',
            '  for i from 1 to n - 1: nums[i - 1] = nums[i]',
            '  nums[n - 1] = first'
          ],
          added: [0, 2, 4]
        },
        {
          label: '5. The decision (reducing large k)',
          question: 'The list has $4$ items and $k = 10$. How many rounds do you really need?',
          answer: 'Only $2$. Every $4$ rounds bring the list back, so use `k = k mod n`, the remainder.',
          choices: [
            { text: 'Just $2$, the remainder', why: '$10$ rounds is two full laps and then $2$ more.', right: true },
            { text: 'Just $4$, the length', why: '$4$ rounds changes nothing at all.' },
            { text: 'All $10$, one by one', why: 'The result is right, but $8$ of those rounds undo themselves.' }
          ],
          code: [
            'n = length of nums',
            'k = k mod n',
            'repeat k times:',
            '  first = nums[0]',
            '  for i from 1 to n - 1: nums[i - 1] = nums[i]',
            '  nums[n - 1] = first'
          ],
          added: [1]
        },
        {
          label: '6. The edges (empty or single-item array)',
          question: 'The list is empty. What goes wrong when you work out `k mod n`?',
          answer: 'It divides by zero. So return early when `n <= 1`.',
          choices: [
            { text: 'The loop runs for ever', why: 'The code fails at the remainder, before any loop.' },
            { text: 'The answer is just $0$', why: 'A remainder after dividing by zero is not defined, and C++ code can crash.' },
            { text: 'It divides by zero', why: 'Checking `n <= 1` first avoids it.', right: true }
          ],
          code: [
            'n = length of nums',
            'if n <= 1: return',
            'k = k mod n',
            'repeat k times:',
            '  first = nums[0]',
            '  for i from 1 to n - 1: nums[i - 1] = nums[i]',
            '  nums[n - 1] = first'
          ],
          added: [1]
        }
      ],
      generateSteps(input) {
        const arr = input.nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const look = asker(steps, () => ({ items: snap(), active: [], sorted: [] }));

        if (n <= 1) {
          steps.push({
            items: snap(),
            say: 'With at most one item there is nothing to rotate.',
            vars: { n, k: input.k },
            pseudoLine: 1,
            cppLine: 5,
            active: [],
            compare: [],
            swapping: [],
            sorted: n === 1 ? [0] : [],
            special: {},
            result: arr.map((it) => it.val)
          });
          return steps;
        }

        const k = input.k % n;
        look(
          `k is ${input.k} and the list has ${n} items. What is the fewest single left moves that gives the same result?`,
          [
            pick(`${k + n}`, false, '', `That includes a whole lap of ${n} moves, which changes nothing.`),
            pick(`${k}`, true, `Every ${n} moves bring the list back, so only the remainder matters.`, ''),
            pick(`${k + 1}`, false, '', 'That moves everything one place too far.')
          ],
          'Think about what a full lap does.',
          { vars: { n, k: input.k } }
        );
        steps.push({
          items: snap(),
          say: `The remainder of ${input.k} divided by ${n} is ${k}, so move left by one ${k} time(s).`,
          vars: { n, k },
          pseudoLine: 2,
          cppLine: 6,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let r = 0; r < k; r++) {
          const firstItem = arr[0];
          look(
            `Round ${r + 1}: after moving everything left by one, which old item is now last?`,
            [
              pick(`The old front item, ${arr[0].val}`, true, 'The front item wraps round to the end.', ''),
              pick(`The old back item, ${arr[n - 1].val}`, false, '', 'It moves one place left with the others.'),
              pick(`The old second item, ${arr[1].val}`, false, '', 'It moves to the front.')
            ],
            'Picture one left move.',
            { vars: { n, k, step: r + 1 } }
          );
          for (let i = 1; i < n; i++) {
            arr[i - 1] = arr[i];
          }
          arr[n - 1] = firstItem;
          steps.push({
            items: snap(),
            say: `Round ${r + 1} of ${k}: everything moves left and ${firstItem.val} goes to the end.`,
            vars: { n, k, step: r + 1 },
            pseudoLine: [4, 5, 6],
            cppLine: [8, 10, 12],
            active: [n - 1],
            compare: [],
            swapping: [],
            sorted: [],
            special: { [n - 1]: 'wrapped' }
          });
        }

        steps.push({
          items: snap(),
          say: `Done after ${k} rounds.`,
          vars: { n, k },
          pseudoLine: 3,
          cppLine: 7,
          active: [],
          compare: [],
          swapping: [],
          sorted: Array.from({ length: n }, (_, i) => i),
          special: {},
          result: arr.map((it) => it.val)
        });

        return steps;
      }
    },
    {
      id: 'temp-buffer',
      name: 'Temp buffer',
      wasteful: 'Rotating one place at a time moves every item again in each of the $k$ rounds, about $n \\cdot k$ moves.',
      idea: 'Copy the first $k$ items to a spare list, slide the others left by $k$ in one go, then copy the spare items onto the end.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'n = length of nums',
        'if n <= 1: return',
        'k = k mod n',
        'temp = nums[0 .. k - 1]',
        'for i from k to n - 1:',
        '  nums[i - k] = nums[i]',
        'for i from 0 to k - 1:',
        '  nums[n - k + i] = temp[i]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'void rotateArray(vector<int>& nums, int k) {',
        '    int n = static_cast<int>(nums.size());',
        '    if (n <= 1) return;',
        '    k %= n;',
        '    if (k == 0) return;',
        '    vector<int> temp(nums.begin(), nums.begin() + k);',
        '    for (int i = k; i < n; ++i) {',
        '        nums[i - k] = nums[i];',
        '    }',
        '    for (int i = 0; i < k; ++i) {',
        '        nums[n - k + i] = temp[i];',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You may borrow a spare tray. How can each item go straight to its final place?',
          answer: 'Put the first $k$ items on the tray, slide the rest left by $k$, then put the tray items at the back.',
          choices: [
            { text: 'Slide everything left by $k$ and fill the back later', why: 'The first $k$ items are overwritten before they are saved.' },
            { text: 'Put the whole list on the tray and leave it there', why: 'The answer has to end up in the original list.' },
            { text: 'Put the first $k$ aside, slide the rest, put them back last', why: 'Each item is moved straight to where it belongs.', right: true }
          ],
          code: [
            'save first k items, shift the rest left by k, put saved items at the end'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (two loops)',
          question: 'Which two loops do the moving?',
          answer: 'One over the back $n - k$ items to shift them, and one over the $k$ saved items to place them.',
          choices: [
            { text: '$k$ loops over the whole list', why: 'That is the one-place method again.' },
            { text: 'One loop inside the other', why: 'The two jobs do not depend on each other item by item.' },
            { text: 'One to slide the rest, one to copy the saved items', why: 'Each item is handled by exactly one of them.', right: true }
          ],
          code: [
            'save the first k items',
            'for each remaining index i:',
            '  shift nums[i] left by k',
            'for each saved item index i:',
            '  copy saved item to the back'
          ],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Where do the item at position $i$ and saved item number $i$ land?',
          answer: 'A shifted item goes from `i` to `i - k`. Saved item `i` goes to `n - k + i`.',
          choices: [
            { text: 'Position `i + k` and position `i`', why: 'That moves to the right and leaves the saved items at the front.' },
            { text: 'Position `i - k` and position `n - k + i`', why: 'The first is $k$ places left, the second is in the last $k$ places.', right: true },
            { text: 'Position `i - 1` and position `n - 1`', why: 'One place left is not enough, and one slot cannot take all saved items.' }
          ],
          code: [
            'save the first k items',
            'for each remaining index i:',
            '  nums[i - k] = nums[i]',
            'for each saved item index i:',
            '  nums[n - k + i] = temp[i]'
          ],
          added: [2, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why must you copy something before sliding?',
          answer: 'Sliding writes over positions `0` to `k - 1`, so those values are kept in `temp`.',
          choices: [
            { text: 'Only one item will be lost', why: 'All of the first $k$ places are written over.' },
            { text: 'The last $k$ items will be overwritten', why: 'They are read and moved left before anything is written on them.' },
            { text: 'The first $k$ items will be overwritten', why: 'They go into `temp` so they can come back at the end.', right: true }
          ],
          code: [
            'n = length of nums',
            'temp = nums[0 .. k - 1]',
            'for each remaining index i:',
            '  nums[i - k] = nums[i]',
            'for each saved item index i:',
            '  nums[n - k + i] = temp[i]'
          ],
          added: [0, 1]
        },
        {
          label: '5. The decision (reducing k)',
          question: 'What happens to `nums[0 .. k - 1]` if $k$ is bigger than $n$?',
          answer: 'It reaches past the end, so first set `k = k mod n`.',
          choices: [
            { text: 'The list simply wraps round by itself', why: 'Positions do not wrap on their own.' },
            { text: 'Nothing, the extra is ignored', why: 'In C++ reading past the end is an error.' },
            { text: 'It reaches past the end of the list', why: 'Taking the remainder keeps $k$ below the length.', right: true }
          ],
          code: [
            'n = length of nums',
            'k = k mod n',
            'temp = nums[0 .. k - 1]',
            'for each remaining index i:',
            '  nums[i - k] = nums[i]',
            'for each saved item index i:',
            '  nums[n - k + i] = temp[i]'
          ],
          added: [1]
        },
        {
          label: '6. The edges (bounds & small arrays)',
          question: 'What are the bounds of the two loops, and what about a list of length $0$ or $1$?',
          answer: 'Return early if `n <= 1`. Then shift `i` from `k` to `n - 1`, and copy back `i` from `0` to `k - 1`.',
          choices: [
            { text: 'Shift from `0`, copy back from `k`', why: 'Position $0 - k$ does not exist.' },
            { text: 'Shift from `k` to `n`, copy back from `0` to `k`', why: 'Both go one step too far.' },
            { text: 'Shift from `k`, copy back from `0`', why: 'Guard the tiny lists first, then every item is moved once.', right: true }
          ],
          code: [
            'n = length of nums',
            'if n <= 1: return',
            'k = k mod n',
            'temp = nums[0 .. k - 1]',
            'for i from k to n - 1:',
            '  nums[i - k] = nums[i]',
            'for i from 0 to k - 1:',
            '  nums[n - k + i] = temp[i]'
          ],
          added: [1, 4, 6]
        }
      ],
      generateSteps(input) {
        const arr = input.nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const look = asker(steps, () => ({ items: snap(), active: [], sorted: [] }));

        if (n <= 1) {
          steps.push({
            items: snap(),
            say: 'With at most one item there is nothing to rotate.',
            vars: { n, k: input.k },
            pseudoLine: 1,
            cppLine: 5,
            active: [],
            compare: [],
            swapping: [],
            sorted: n === 1 ? [0] : [],
            special: {},
            result: arr.map((it) => it.val)
          });
          return steps;
        }

        const k = input.k % n;
        if (k === 0) {
          steps.push({
            items: snap(),
            say: `k = ${input.k} is a whole number of laps of ${n}, so nothing moves.`,
            vars: { n, k },
            pseudoLine: 2,
            cppLine: 7,
            active: [],
            compare: [],
            swapping: [],
            sorted: Array.from({ length: n }, (_, i) => i),
            special: {},
            result: arr.map((it) => it.val)
          });
          return steps;
        }

        const temp = arr.slice(0, k);
        look(
          `k is ${k}. Which values must be kept aside before sliding?`,
          [
            pick(`The last ${k}`, false, '', 'They are moved left before anything is written over them.'),
            pick(`All ${n}`, false, '', 'The others can slide straight to their places.'),
            pick(`The first ${k}`, true, 'Sliding will write over these places.', '')
          ],
          'Think about which places get written over.',
          { vars: { n, k } }
        );
        steps.push({
          items: snap(),
          say: `Set the first ${k} aside in temp: [${temp.map((t) => t.val).join(', ')}].`,
          vars: { n, k },
          pseudoLine: 3,
          cppLine: 8,
          active: Array.from({ length: k }, (_, i) => i),
          compare: [],
          swapping: [],
          sorted: [],
          lifted: Array.from({ length: k }, (_, i) => i),
          special: {}
        });

        for (let i = k; i < n; i++) {
          if (i === k) {
            look(
              `With k = ${k}, where does the ${arr[i].val} at position ${i} go?`,
              [
                pick(`To position ${i - k}`, true, `It moves ${k} to the left.`, ''),
                pick(`It stays at position ${i}`, false, '', 'Every item behind the first k moves left.'),
                pick(`To position ${n - 1}`, false, '', 'The back of the list is for the saved values.')
              ],
              `Now look at position ${i}.`,
              { vars: { n, k, i }, active: [i], pointers: { i } }
            );
          }
          arr[i - k] = { id: arr[i - k].id, val: arr[i].val };
          steps.push({
            items: snap(),
            say: `Move ${arr[i - k].val} from position ${i} straight to position ${i - k}.`,
            vars: { n, k, i },
            pseudoLine: 5,
            cppLine: 10,
            active: [i - k],
            compare: [],
            swapping: [],
            sorted: Array.from({ length: i - k + 1 }, (_, idx) => idx),
            special: {},
            pointers: { i }
          });
        }

        for (let i = 0; i < k; i++) {
          if (i === 0) {
            look(
              `The first saved value is ${temp[0].val}. Which position does it go to?`,
              [
                pick('Position 0', false, '', 'That would undo the rotation.'),
                pick(`Position ${n - k}`, true, `The saved values fill the last ${k} places, in order.`, ''),
                pick(`Position ${n}`, false, '', 'That is past the end of the list.')
              ],
              'The slide is done.',
              { vars: { n, k }, sorted: Array.from({ length: n - k }, (_, idx) => idx) }
            );
          }
          arr[n - k + i] = { id: arr[n - k + i].id, val: temp[i].val };
          steps.push({
            items: snap(),
            say: `Put the saved ${temp[i].val} at position ${n - k + i}.`,
            vars: { n, k, i },
            pseudoLine: 7,
            cppLine: 13,
            active: [n - k + i],
            compare: [],
            swapping: [],
            sorted: Array.from({ length: n - k + i + 1 }, (_, idx) => idx),
            special: { [n - k + i]: 'from temp' }
          });
        }

        steps.push({
          items: snap(),
          say: 'The rotation is done.',
          vars: { n, k },
          pseudoLine: 7,
          cppLine: 14,
          active: [],
          compare: [],
          swapping: [],
          sorted: Array.from({ length: n }, (_, idx) => idx),
          special: {},
          result: arr.map((it) => it.val)
        });

        return steps;
      }
    },
    {
      id: 'reversal',
      name: 'Three reversals',
      wasteful: 'The spare list uses extra memory for $k$ items.',
      idea: 'Flip the first $k$ items, flip the rest, then flip the whole list. To flip means to reverse the order.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'n = length of nums',
        'if n <= 1: return',
        'k = k mod n',
        'if k == 0: return',
        'reverse(nums, 0, k - 1)',
        'reverse(nums, k, n - 1)',
        'reverse(nums, 0, n - 1)'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'void rotateArray(vector<int>& nums, int k) {',
        '    int n = static_cast<int>(nums.size());',
        '    if (n <= 1) return;',
        '    k %= n;',
        '    if (k == 0) return;',
        '    reverse(nums.begin(), nums.begin() + k);',
        '    reverse(nums.begin() + k, nums.end());',
        '    reverse(nums.begin(), nums.end());',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You may only flip blocks of the list end to end. How can that rotate it?',
          answer: 'Flip the first $k$, flip the rest, then flip everything.',
          choices: [
            { text: 'Flip the whole list once', why: 'That reverses the order, which is not a rotation.' },
            { text: 'Flip each part, then flip the whole', why: 'The last flip swaps the two blocks and puts each back in order.', right: true },
            { text: 'Flip only the first $k$ items', why: 'They stay at the front.' }
          ],
          code: [
            'reverse first k, reverse rest, reverse all'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (three reversals)',
          question: 'Which action do you use three times?',
          answer: 'A `reverse` helper that flips one stretch of the list, used on three stretches.',
          choices: [
            { text: 'Move one item to the back', why: 'That is the one-place rotation.' },
            { text: 'Copy a stretch into a spare list', why: 'Flipping swaps pairs inside the list.' },
            { text: 'Flip a chosen stretch of the list', why: 'The same action works for the front, the rest and the whole.', right: true }
          ],
          code: [
            'reverse the first k elements',
            'reverse the remaining elements',
            'reverse the whole array'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you tell `reverse` which part to flip?',
          answer: 'Give it the first and last position: `[0, k - 1]`, `[k, n - 1]`, `[0, n - 1]`.',
          choices: [
            { text: 'Give it the first value and last value', why: 'Values can repeat and do not mark places.' },
            { text: 'Give it only the length of the part', why: 'A length alone does not say where the part starts.' },
            { text: 'Give it the start and end positions', why: 'Those two positions name the stretch exactly.', right: true }
          ],
          code: [
            'reverse(nums, 0, k - 1)',
            'reverse(nums, k, n - 1)',
            'reverse(nums, 0, n - 1)'
          ],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What must be ready before the three calls?',
          answer: 'The length `n`, and `k` reduced to `k mod n` so `k - 1` stays inside the list.',
          choices: [
            { text: 'The length and the reduced $k$', why: 'They give every start and end position.', right: true },
            { text: 'The biggest value in the list', why: 'Values do not matter for rotating.' },
            { text: 'A spare list of size $k$', why: 'Flipping swaps items in place.' }
          ],
          code: [
            'n = length of nums',
            'k = k mod n',
            'reverse(nums, 0, k - 1)',
            'reverse(nums, k, n - 1)',
            'reverse(nums, 0, n - 1)'
          ],
          added: [0, 1]
        },
        {
          label: '5. The decision (when no rotation is needed)',
          question: '$k$ is a multiple of the length, so `k mod n` is $0$. What should happen?',
          answer: 'Return at once. Moving by $0$ changes nothing.',
          choices: [
            { text: 'Run the flips with `k` left at its old value', why: '`k - 1` could point past the end.' },
            { text: 'Return straight away', why: 'The list is already the answer.', right: true },
            { text: 'Set `k` to the length instead', why: 'That asks for extra work for the same list.' }
          ],
          code: [
            'n = length of nums',
            'k = k mod n',
            'if k == 0: return',
            'reverse(nums, 0, k - 1)',
            'reverse(nums, k, n - 1)',
            'reverse(nums, 0, n - 1)'
          ],
          added: [2]
        },
        {
          label: '6. The edges (empty or single-item array)',
          question: 'The list has $0$ or $1$ items. What should the code do first?',
          answer: 'Return if `n <= 1`, before `k mod n`, so an empty list never divides by zero.',
          choices: [
            { text: 'Check `n <= 1` and return', why: 'Nothing can move, and the division is avoided.', right: true },
            { text: 'Work out `k mod n` first', why: 'With $n = 0$ that divides by zero.' },
            { text: 'Flip it anyway', why: 'The remainder has to be worked out first, and that fails on an empty list.' }
          ],
          code: [
            'n = length of nums',
            'if n <= 1: return',
            'k = k mod n',
            'if k == 0: return',
            'reverse(nums, 0, k - 1)',
            'reverse(nums, k, n - 1)',
            'reverse(nums, 0, n - 1)'
          ],
          added: [1]
        }
      ],
      generateSteps(input) {
        const arr = input.nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const look = asker(steps, () => ({ items: snap(), active: [], sorted: [] }), 4);

        if (n <= 1) {
          steps.push({
            items: snap(),
            say: 'With at most one item there is nothing to rotate.',
            vars: { n, k: input.k },
            pseudoLine: 1,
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

        const k = input.k % n;
        look(
          `k is ${input.k} and the list has ${n} items. What is the fewest single left moves that gives the same result?`,
          [
            pick(`${k + n}`, false, '', `That includes a whole lap of ${n} moves, which changes nothing.`),
            pick(`${k}`, true, `Every ${n} moves bring the list back, so only the remainder matters.`, ''),
            pick(`${k + 1}`, false, '', 'That moves everything one place too far.')
          ],
          'Think about what a full lap does.',
          { vars: { n, k: input.k } }
        );
        steps.push({
          items: snap(),
          say: `The remainder of ${input.k} divided by ${n} is ${k}.`,
          vars: { n, k },
          pseudoLine: 2,
          cppLine: 7,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        if (k === 0) {
          steps.push({
            items: snap(),
            say: 'The remainder is 0, so the list stays as it is.',
            vars: { n, k },
            pseudoLine: 3,
            cppLine: 8,
            active: [],
            compare: [],
            swapping: [],
            sorted: Array.from({ length: n }, (_, i) => i),
            special: {},
            result: arr.map((it) => it.val)
          });
          return steps;
        }

        const revRange = (l0, r0, labelText, pLine, cLine) => {
          steps.push({
            items: snap(),
            say: `${labelText}: flip positions ${l0} to ${r0}.`,
            vars: { n, k, left: l0, right: r0 },
            pseudoLine: pLine,
            cppLine: cLine,
            active: [],
            compare: [],
            swapping: [],
            sorted: [],
            range: [l0, r0],
            special: {}
          });
          let l = l0;
          let r = r0;
          while (l < r) {
            const tmp = arr[l];
            arr[l] = arr[r];
            arr[r] = tmp;
            steps.push({
              items: snap(),
              say: `Swap positions ${l} and ${r}.`,
              vars: { n, k, left: l, right: r },
              pseudoLine: pLine,
              cppLine: cLine,
              active: [],
              compare: [],
              swapping: [l, r],
              sorted: [],
              range: [l0, r0],
              special: {}
            });
            l++;
            r--;
          }
        };

        look(
          'Which part do you flip first?',
          [
            pick(`Positions 0 to ${k - 1}`, true, 'The first k items are flipped before anything else.', 'That part is not the one for this turn.'),
            pick(`Positions ${k} to ${n - 1}`, false, 'The front part is done, so the rest comes next.', 'That part is not the one for this turn.'),
            pick(`Positions 0 to ${n - 1}`, false, 'Both parts are flipped, so one flip of everything swaps them.', 'The whole list is flipped last.')
          ],
          'Choose the part.',
          { vars: { n, k } }
        );
        revRange(0, k - 1, 'Step 1 (front k)', 4, 9);
        look(
          'Which part do you flip second?',
          [
            pick(`Positions 0 to ${k - 1}`, false, 'The first k items are flipped before anything else.', 'That part is not the one for this turn.'),
            pick(`Positions ${k} to ${n - 1}`, true, 'The front part is done, so the rest comes next.', 'That part is not the one for this turn.'),
            pick(`Positions 0 to ${n - 1}`, false, 'Both parts are flipped, so one flip of everything swaps them.', 'The whole list is flipped last.')
          ],
          'Choose the part.',
          { vars: { n, k } }
        );
        revRange(k, n - 1, 'Step 2 (remaining n - k)', 5, 10);
        look(
          'Which part do you flip third?',
          [
            pick(`Positions 0 to ${k - 1}`, false, 'The first k items are flipped before anything else.', 'That part is not the one for this turn.'),
            pick(`Positions ${k} to ${n - 1}`, false, 'The front part is done, so the rest comes next.', 'That part is not the one for this turn.'),
            pick(`Positions 0 to ${n - 1}`, true, 'Both parts are flipped, so one flip of everything swaps them.', 'The whole list is flipped last.')
          ],
          'Choose the part.',
          { vars: { n, k } }
        );
        revRange(0, n - 1, 'Step 3 (whole array)', 6, 11);

        steps.push({
          items: snap(),
          say: `All three flips are done. The list is rotated left by ${k}.`,
          vars: { n, k },
          pseudoLine: 6,
          cppLine: 11,
          active: [],
          compare: [],
          swapping: [],
          sorted: Array.from({ length: n }, (_, i) => i),
          special: {},
          result: arr.map((it) => it.val)
        });

        return steps;
      }
    }
  ],
  slips: [
    'Not doing `k = k % n`, so the code reaches past the end when $k$ is bigger than the length.',
    'Flipping the whole list first with the same two parts, which rotates to the right.',
    'Working out `k % n` on an empty list, which divides by zero.'
  ],
  history: 'Jon Bentley\'s book Programming Pearls describes the three-flip method and shows it with a hand-turning demonstration that he credits to Doug McIlroy.',
  quiz: [
    {
      q: 'What is `[1, 2, 3, 4, 5]` after rotating left by $7$?',
      choices: [
        {
          text: '`[3, 4, 5, 1, 2]`',
          why: '$7$ leaves a remainder of $2$ after dividing by $5$, so it is a rotation by $2$.',
          right: true
        },
        {
          text: '`[4, 5, 1, 2, 3]`',
          why: 'That is a rotation by $3$, or a right rotation by $2$.'
        },
        {
          text: '`[1, 2, 3, 4, 5]`',
          why: 'Only multiples of $5$ bring the list back.'
        }
      ]
    },
    {
      q: 'You rotate a list of $4$ items left by $12$. What comes out?',
      choices: [
        {
          text: 'An error, as $12$ is past the end',
          why: 'Taking the remainder first keeps every position valid.'
        },
        {
          text: 'The list in reverse',
          why: 'Rotating never reverses the order.'
        },
        {
          text: 'The same list',
          why: '$12$ is three full laps of $4$.',
          right: true
        }
      ]
    },
    {
      q: 'You only do the first two flips and skip the whole-list flip. What is `[1, 2, 3, 4]` with $k = 1$?',
      choices: [
        {
          text: '`[2, 3, 4, 1]`',
          why: 'That is the answer after the third flip as well.'
        },
        {
          text: '`[1, 4, 3, 2]`',
          why: 'Flipping one item changes nothing, and the last three are reversed.',
          right: true
        },
        {
          text: '`[4, 3, 2, 1]`',
          why: 'That would be one flip of the whole list.'
        }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Three flips move each of the $n$ items at most twice. The spare-list way is also $O(n)$. One place at a time is $O(n \\cdot k)$, with $k$ already cut down below $n$.',
    space: '$O(1)$',
    spaceExplain: 'Flipping swaps pairs inside the list with a couple of position variables. The spare-list way needs $O(k)$ extra.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/left-rotate-array',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/left-rotate-array-by-k-places'
  }
};
