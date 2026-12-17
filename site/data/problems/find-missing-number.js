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
  slug: 'find-missing-number',
  topic: 'arrays',
  title: 'Find missing number',
  summary: 'A list holds $n$ different numbers taken from $0$ to $n$, so exactly one is left out. Find it.',
  defaultNumbers: [3, 0, 1, 5, 2],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 3);
    const missing = Math.floor(Math.random() * (n + 1));
    const arr = [];
    for (let v = 0; v <= n; v++) {
      if (v !== missing) arr.push(v);
    }
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
    }
    return arr;
  },
  expected(input) {
    const n = input.length;
    const expectedSum = (n * (n + 1)) / 2;
    let actualSum = 0;
    for (const x of input) actualSum += x;
    return expectedSum - actualSum;
  },
  art: {
    // Shows: numbered slots 0..5 with one dashed empty slot in clay and a sum/XOR check pointing at the gap
    why:
      box(14, 48, 28, 30, 'sage') +
      box(48, 48, 28, 30, 'sage') +
      box(82, 48, 28, 30, 'sage') +
      box(116, 48, 28, 30, 'sage') +
      box(150, 48, 28, 30, 'clay') +
      box(184, 48, 28, 30, 'sage') +
      label(28, 67, '0') +
      label(62, 67, '1') +
      label(96, 67, '2') +
      label(130, 67, '3') +
      label(164, 67, '?') +
      label(198, 67, '5') +
      L('M28 40Q110 14 164 42', 'stroke-dasharray="3 3"') +
      travel('M28 40Q110 14 164 42', 'clay', '3.2s') +
      label(110, 108, 'one missing from 0..n'),
    // Shows: paired bits cancelling out with XOR while one unpaired value survives to the right
    story:
      box(20, 22, 34, 24, 'blue') +
      box(20, 56, 34, 24, 'blue') +
      label(37, 38, 'a') +
      label(37, 72, 'a') +
      L('M54 34H84M54 68H84M84 34V68M84 51H112') +
      box(112, 39, 30, 24, 'sand') +
      label(127, 55, '0') +
      box(164, 39, 36, 24, 'sage') +
      label(182, 55, 'miss') +
      L('M142 51H164', 'stroke-dasharray="3 3"') +
      label(110, 108, 'a XOR a = 0 leaves the lone value'),
    // Shows: two identical pairs entering an XOR gate and one unpaired number entering beside them
    guess:
      box(18, 20, 38, 22, 'blue') +
      box(18, 50, 38, 22, 'blue') +
      box(18, 80, 38, 22, 'clay') +
      label(37, 35, 'x') +
      label(37, 65, 'x') +
      label(37, 95, 'y') +
      L('M56 31H104M56 61H104M56 91H104M104 31V91M104 61H136') +
      box(136, 45, 62, 32, 'sand') +
      label(167, 65, 'XOR = ?') +
      dot(104, 61, 'sage') +
      label(110, 118, 'every pair cancels')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    long long n = static_cast<long long>(a.size());',
    '    long long total = n * (n + 1) / 2;',
    '    for (int x : a) total -= x;',
    '    return static_cast<int>(total);',
    '  };',
    '  vector<vector<int>> fixed = {{0}, {1}, {0, 1}, {1, 0}, {3, 0, 1}, {3, 0, 1, 5, 2}, {0, 1, 2, 3, 4}};',
    '  for (const auto& a : fixed) {',
    '    if (missingNumber(a) != ref(a)) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    int n = 1 + rand() % 40;',
    '    int miss = rand() % (n + 1);',
    '    vector<int> a;',
    '    for (int v = 0; v <= n; ++v) if (v != miss) a.push_back(v);',
    '    for (int i = n - 1; i > 0; --i) swap(a[i], a[rand() % (i + 1)]);',
    '    if (missingNumber(a) != miss) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'When you know what the full set should be, comparing it with what arrived shows the gap without sorting.',
    uses: [
      {
        title: 'Spotting a lost item',
        detail: 'If items are numbered in a row and exactly one fails to arrive, one running total names it.'
      },
      {
        title: 'Recovering lost data',
        detail: 'Some storage systems keep the XOR of several blocks, so any one lost block can be rebuilt from the rest.'
      }
    ]
  },
  story: {
    title: 'The same trick on disks',
    text: 'Some RAID disk setups store parity: the XOR of the data on several drives. If one drive fails, XORing the surviving drives with the parity cancels everything they hold and leaves the missing data.'
  },
  guessFirst: {
    question: 'XOR compares two numbers bit by bit and gives 1 where they differ, so a number XOR itself is $0$. XOR together $0, 1, 2, 3, 4, 5$ and also $3, 0, 1, 5, 2$. What is left?',
    choices: [
      '$4$',
      '$0$',
      'It depends on the order'
    ],
    correctIndex: 0,
    explanation: 'The order of XOR does not matter. Every number except $4$ appears twice and cancels to $0$, so only $4$ is left.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'brute',
      name: 'Linear search each',
      wasteful: null,
      idea: 'Try each number from $0$ to $n$ in turn, where $n$ is the length of the list. The first one you cannot find in the list is the answer.',
      hasCallStack: false,
      pseudo: [
        'n = length of nums',
        'for x from 0 to n:',
        '  found = false',
        '  for i from 0 to n - 1:',
        '    if nums[i] == x:',
        '      found = true',
        '      break',
        '  if not found:',
        '    return x'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int missingNumber(const vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    for (int x = 0; x <= n; ++x) {',
        '        bool found = false;',
        '        for (int i = 0; i < n; ++i) {',
        '            if (nums[i] == x) {',
        '                found = true;',
        '                break;',
        '            }',
        '        }',
        '        if (!found) {',
        '            return x;',
        '        }',
        '    }',
        '    return -1;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Lockers hold tickets from $0$ to $5$, and one ticket is gone. With no tricks, how do you find which?',
          answer: 'Look for ticket $0$, then $1$, then $2$, up to $n$. Stop at the first one you cannot find.',
          choices: [
            { text: 'Read the list and take the smallest value', why: 'The smallest value is present, so it is not the missing one.' },
            { text: 'Take the last value and add one', why: 'The list is in no particular order.' },
            { text: 'Look for each number in turn until one is absent', why: 'Every possible number gets tried.', right: true }
          ],
          code: [
            'check each number from 0 to n until one is not in nums'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (outer loop)',
          question: 'Which candidates must the outer loop try?',
          answer: 'Every whole number $x$ from $0$ up to and including $n$.',
          choices: [
            { text: 'Only the values in the list', why: 'The missing number is not in the list.' },
            { text: 'From $1$ to $n - 1$', why: 'The missing one can be $0$ or $n$.' },
            { text: 'Each number from $0$ to $n$', why: 'That covers all $n + 1$ possibilities.', right: true }
          ],
          code: [
            'for x from 0 to n:',
            '  search for x in nums',
            '  if x is missing, return x'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you test one candidate $x$?',
          answer: 'Walk the positions $i$ of `nums` and compare `nums[i]` with $x$.',
          choices: [
            { text: 'Compare $x$ with each position number', why: 'Positions always run $0$ to $n - 1$, whatever is stored.' },
            { text: 'Look only at position $x$', why: 'The list is not in order.' },
            { text: 'Compare $x$ with each value in the list', why: 'It is present only if one of the values equals it.', right: true }
          ],
          code: [
            'for x from 0 to n:',
            '  for i from 0 to n - 1:',
            '    check if nums[i] == x',
            '  if x was not seen, return x'
          ],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What must you note down for each candidate?',
          answer: 'The length $n$, and a flag `found` that is reset to `false` for every new $x$.',
          choices: [
            { text: 'A list of all the values already seen', why: 'Only a yes or no is needed for the current candidate.' },
            { text: 'One flag set once, before all the searches', why: 'After the first hit it would stay true for good.' },
            { text: 'A fresh `found = false` for each new $x$', why: 'Each search needs its own answer.', right: true }
          ],
          code: [
            'n = length of nums',
            'for x from 0 to n:',
            '  found = false',
            '  for i from 0 to n - 1:',
            '    check if nums[i] == x',
            '  if not found, return x'
          ],
          added: [0, 2, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'You find `nums[i] == x`. What now, and what happens after the inner loop?',
          answer: 'Set `found = true` and `break`, which leaves the inner loop. After the loop, if nothing was found, return $x$.',
          choices: [
            { text: 'Stop this search and try the next $x$', why: 'One sighting is enough to rule $x$ out.', right: true },
            { text: 'Keep scanning to count the copies', why: 'The values are all different.' },
            { text: 'Return $x$ right away', why: '$x$ is present, so it is not missing.' }
          ],
          code: [
            'n = length of nums',
            'for x from 0 to n:',
            '  found = false',
            '  for i from 0 to n - 1:',
            '    if nums[i] == x:',
            '      found = true',
            '      break',
            '  if not found:',
            '    return x'
          ],
          added: [4, 5, 6, 7, 8]
        },
        {
          label: '6. The edges (bounds)',
          question: 'Why does $x$ go up to $n$ while $i$ stops at $n - 1$?',
          answer: 'There are $n$ positions, $0$ to $n - 1$, but $n + 1$ possible values, $0$ to $n$.',
          choices: [
            { text: 'There is one more value than there are slots', why: 'So the missing number can be $n$ itself.', right: true },
            { text: 'It is a safety margin', why: 'The extra candidate is a real possibility, not a margin.' },
            { text: 'Position $n$ holds the missing value', why: 'There is no position $n$.' }
          ],
          code: [
            'n = length of nums',
            'for x from 0 to n:',
            '  found = false',
            '  for i from 0 to n - 1:',
            '    if nums[i] == x:',
            '      found = true',
            '      break',
            '  if not found:',
            '    return x'
          ],
          added: [1, 3]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const look = asker(steps, () => ({ items: snap(), active: [], sorted: [...checked] }));
        const checked = [];

        steps.push({
          items: snap(),
          say: `Start with ${n} numbers taken from $0$ to ${n}. Test each candidate $x$ one by one.`,
          vars: { n },
          pseudoLine: 0,
          cppLine: 4,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let x = 0; x <= n; x++) {
          let found = false;
          steps.push({
            items: snap(),
            say: `Search for candidate $x = ${x}$ in the array.`,
            vars: { n, x, found },
            pseudoLine: [1, 2],
            cppLine: [5, 6],
            active: [],
            compare: [],
            swapping: [],
            sorted: [...checked],
            special: {}
          });

          for (let i = 0; i < n; i++) {
            const match = arr[i].val === x;
            look(
              `You want ${x} and position ${i} holds ${arr[i].val}. What now?`,
              [
                pick(`${x} is here, so try the next number`, match, `Seeing it once shows that ${x} is not missing.`, `This value is not ${x}.`),
                pick('Look at the next position', !match && i < n - 1, 'There are still values to check.', match ? 'You have just found it.' : 'There is no next position.'),
                pick(`Answer that ${x} is missing`, !match && i === n - 1, 'The whole list was checked without seeing it.', match ? 'You have just found it.' : 'There are still positions to check.')
              ],
              `Searching for ${x}.`,
              { vars: { n, x, i }, active: [i], pointers: { i } }
            );
            steps.push({
              items: snap(),
              say: match
                ? `nums[${i}] = ${arr[i].val} is the number we want. Stop looking for ${x}.`
                : `nums[${i}] = ${arr[i].val} is not ${x}. Keep looking.`,
              vars: { n, x, i, found: match },
              pseudoLine: match ? [4, 5, 6] : 4,
              cppLine: match ? [8, 9, 10] : 8,
              active: [i],
              compare: [i],
              swapping: [],
              sorted: [...checked],
              found: match ? [i] : [],
              pointers: { i },
              special: {}
            });
            if (match) {
              found = true;
              checked.push(i);
              break;
            }
          }

          if (!found) {
            steps.push({
              items: snap(),
              say: `Finished scanning and never saw ${x}. The missing number is ${x}!`,
              vars: { n, x, found: false },
              pseudoLine: [7, 8],
              cppLine: [13, 14],
              active: [],
              compare: [],
              swapping: [],
              sorted: [...checked],
              note: `Missing number = ${x}`,
              special: {},
              result: x
            });
            return steps;
          }
        }

        return steps;
      }
    },
    {
      id: 'sum',
      name: 'Sum formula',
      wasteful: 'Searching the whole list once for each candidate takes about $n^2$ comparisons.',
      idea: 'Work out what $0 + 1 + \\dots + n$ should add up to, then take away the sum of the list. What is left is the missing number.',
      hasCallStack: false,
      pseudo: [
        'n = length of nums',
        'expectedSum = n * (n + 1) / 2',
        'actualSum = 0',
        'for each x in nums:',
        '  actualSum = actualSum + x',
        'return expectedSum - actualSum'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int missingNumber(const vector<int>& nums) {',
        '    long long n = static_cast<long long>(nums.size());',
        '    long long expectedSum = n * (n + 1) / 2;',
        '    long long actualSum = 0;',
        '    for (int x : nums) {',
        '        actualSum += x;',
        '    }',
        '    return static_cast<int>(expectedSum - actualSum);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'A full box should weigh $15$ and yours weighs $11$. One item is gone. How heavy was it?',
          answer: 'Subtract the sum of the list from the sum of all numbers $0$ to $n$.',
          choices: [
            { text: 'Take away what you have from the full total', why: 'Everything that is present cancels, leaving the gap.', right: true },
            { text: 'Divide the total by the number of items', why: 'That gives an average, not the missing item.' },
            { text: 'Find the smallest item and add one', why: 'The sizes of the other items do not show which is gone.' }
          ],
          code: [
            'subtract the array sum from the sum of 0..n'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (single loop)',
          question: 'What loop do you need for the sum of the list?',
          answer: 'One walk over every value `x` in `nums`.',
          choices: [
            { text: 'Two loops, one inside the other', why: 'Adding needs only one look at each value.' },
            { text: 'A loop from $0$ to $n$ searching for each number', why: 'That is the slow method again.' },
            { text: 'A single loop over the list', why: 'Each value is added once.', right: true }
          ],
          code: [
            'compute expectedSum of 0..n',
            'for each x in nums:',
            '  add x to actualSum',
            'return expectedSum - actualSum'
          ],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What happens to each value `x`?',
          answer: 'Add it into `actualSum`.',
          choices: [
            { text: 'Subtract $x$ from $n$', why: 'That forgets the values handled before.' },
            { text: 'Compare $x$ with its position', why: 'The list is not in order, so this says nothing.' },
            { text: 'Add it to the running total', why: 'After the loop the total covers the whole list.', right: true }
          ],
          code: [
            'compute expectedSum of 0..n',
            'for each x in nums:',
            '  actualSum = actualSum + x',
            'return expectedSum - actualSum'
          ],
          added: [2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which values do you need to keep?',
          answer: '`n`, `expectedSum = n * (n + 1) / 2` and `actualSum`, which starts at $0$.',
          choices: [
            { text: 'A copy of the list in order', why: 'A sum does not care about order.' },
            { text: 'A flag for every number', why: 'Two totals are enough.' },
            { text: 'The two totals and the length', why: 'Nothing else is used in the last step.', right: true }
          ],
          code: [
            'n = length of nums',
            'expectedSum = n * (n + 1) / 2',
            'actualSum = 0',
            'for each x in nums:',
            '  actualSum = actualSum + x',
            'return expectedSum - actualSum'
          ],
          added: [0, 1, 2]
        },
        {
          label: '5. The decision (formula)',
          question: 'The expected total is $15$ and the list adds to $11$. Why is $15 - 11$ sure to be the missing number?',
          answer: 'Every number that is present is in both totals and cancels, so only the absent one remains.',
          choices: [
            { text: 'Present numbers cancel out', why: 'Only the absent number is counted on one side.', right: true },
            { text: 'It works only if the list is sorted', why: 'Adding gives the same total in any order.' },
            { text: 'It works only if the gap is in the middle', why: 'The argument holds for any missing number.' }
          ],
          code: [
            'n = length of nums',
            'expectedSum = n * (n + 1) / 2',
            'actualSum = 0',
            'for each x in nums:',
            '  actualSum = actualSum + x',
            'return expectedSum - actualSum'
          ],
          added: [1, 5]
        },
        {
          label: '6. The edges (zero & overflow)',
          question: 'What if $0$ is the missing number, and what if $n$ is very large?',
          answer: 'The two totals match, so the answer is $0$. In C++ use `long long`, a 64-bit integer, so `n * (n + 1)` does not overflow.',
          choices: [
            { text: 'Return $0$, and use a wide number type', why: 'Both edges are then handled.', right: true },
            { text: 'Use a small type, since the result is small', why: 'The totals along the way can be far bigger than the result.' },
            { text: 'Return $-1$ when the totals match', why: 'Matching totals mean $0$ is missing.' }
          ],
          code: [
            'n = length of nums',
            'expectedSum = n * (n + 1) / 2',
            'actualSum = 0',
            'for each x in nums:',
            '  actualSum = actualSum + x',
            'return expectedSum - actualSum'
          ],
          added: [1, 5]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const expectedSum = (n * (n + 1)) / 2;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const look = asker(steps, () => ({ items: snap(), active: [], sorted: [] }));
        let actualSum = 0;

        look(
          `The list should hold 0 to ${n} with one number gone. What does the full set 0 to ${n} add up to?`,
          [
            pick(`${expectedSum - n}`, false, '', `That is the total without ${n}.`),
            pick(`${expectedSum + n + 1}`, false, '', `That goes one number too far, up to ${n + 1}.`),
            pick(`${expectedSum}`, true, `${n} times ${n + 1}, halved.`, '')
          ],
          'Work out the full total first.',
          { vars: { n } }
        );
        look(
          `The full total is ${expectedSum}. What do you do with the values in the list?`,
          [
            pick('Add them all into a second total', true, 'The gap between the two totals is the missing number.', ''),
            pick('Search the list for each number', false, '', 'That works but repeats a lot of looking.'),
            pick('Multiply them all together', false, '', 'A single 0 would turn the whole product into 0.')
          ],
          'Now use the list.',
          { vars: { n, expectedSum } }
        );
        steps.push({
          items: snap(),
          say: `For $n = ${n}$, all the numbers $0$ to ${n}$ add up to $\\frac{${n} \\cdot ${n + 1}}{2} = ${expectedSum}$.`,
          vars: { n, expectedSum, actualSum: 0 },
          pseudoLine: [0, 1, 2],
          cppLine: [4, 5, 6],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          note: `expectedSum = ${n} * ${n + 1} / 2 = ${expectedSum}`,
          special: {}
        });

        for (let i = 0; i < n; i++) {
          actualSum += arr[i].val;
          steps.push({
            items: snap(),
            say: `Add nums[${i}] = ${arr[i].val}. actualSum, the total so far, is ${actualSum}.`,
            vars: { n, i, expectedSum, actualSum },
            pseudoLine: [3, 4],
            cppLine: [7, 8],
            active: [i],
            compare: [],
            swapping: [],
            sorted: Array.from({ length: i + 1 }, (_, k) => k),
            pointers: { i },
            note: `expectedSum (${expectedSum}) - actualSum (${actualSum}) = ${expectedSum - actualSum}`,
            special: {}
          });
        }

        const ans = expectedSum - actualSum;
        look(
          `The full total is ${expectedSum} and the list adds to ${actualSum}. How do you get the missing number?`,
          [
            pick('actualSum - expectedSum', false, '', 'The order is backwards and can go below zero.'),
            pick('expectedSum - actualSum', true, 'What the full set has and the list lacks is the gap.', ''),
            pick('expectedSum + actualSum', false, '', 'Adding counts the present numbers twice.')
          ],
          'Both totals are ready.',
          { vars: { n, expectedSum, actualSum }, sorted: Array.from({ length: n }, (_, k) => k) }
        );
        steps.push({
          items: snap(),
          say: `Subtract: $${expectedSum} - ${actualSum} = ${ans}$. The missing number is ${ans}.`,
          vars: { n, expectedSum, actualSum, missing: ans },
          pseudoLine: 5,
          cppLine: 10,
          active: [],
          compare: [],
          swapping: [],
          sorted: Array.from({ length: n }, (_, k) => k),
          note: `Missing = ${expectedSum} - ${actualSum} = ${ans}`,
          special: {},
          result: ans
        });

        return steps;
      }
    },
    {
      id: 'xor',
      name: 'XOR cancellation',
      wasteful: 'The totals grow large and need a 64-bit number when $n$ is big. XOR values never grow past the size of $n$.',
      idea: 'XOR compares two numbers bit by bit and gives 1 where they differ, so a number XOR itself is 0. Combine all positions, all values and $n$, and only the missing number is left.',
      hasCallStack: false,
      pseudo: [
        'n = length of nums',
        'ans = n',
        'for i from 0 to n - 1:',
        '  ans = ans XOR i XOR nums[i]',
        'return ans'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int missingNumber(const vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    int ans = n;',
        '    for (int i = 0; i < n; ++i) {',
        '        ans ^= i ^ nums[i];',
        '    }',
        '    return ans;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Every guest at a party has a twin, except one. Pairs leave together. Who is left? Now use XOR, where $a$ XOR $a$ is $0$.',
          answer: 'XOR all numbers $0$ to $n$ with all values in `nums`. Each matching pair cancels.',
          choices: [
            { text: 'XOR only the values in the list', why: 'Nothing is paired, so nothing is revealed.' },
            { text: 'XOR the full range with the list', why: 'Every present number appears twice and cancels.', right: true },
            { text: 'XOR only the numbers $0$ to $n$', why: 'That gives the same result for every list.' }
          ],
          code: [
            'XOR all numbers 0..n with all values in nums'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (single loop)',
          question: 'How do you visit positions and values together?',
          answer: 'Loop $i$ from $0$ to $n - 1$. Each turn gives both `i` and `nums[i]`.',
          choices: [
            { text: 'One loop that uses both `i` and `nums[i]`', why: 'Each turn folds in one position and one value.', right: true },
            { text: 'A loop over values only', why: 'The position numbers would be missing from the mix.' },
            { text: 'Two separate passes, each searching the list', why: 'Searching is not needed.' }
          ],
          code: [
            'for i from 0 to n - 1:',
            '  combine i and nums[i] into ans'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What does one turn do to `ans`?',
          answer: '`ans = ans XOR i XOR nums[i]`.',
          choices: [
            { text: 'Add `i` and `nums[i]` to `ans`', why: 'Adding does not cancel pairs.' },
            { text: 'Fold both `i` and `nums[i]` in with XOR', why: 'Twins cancel as they meet, now or later.', right: true },
            { text: 'Set `ans` to `i XOR nums[i]`', why: 'Everything from earlier turns would be thrown away.' }
          ],
          code: [
            'for i from 0 to n - 1:',
            '  ans = ans XOR i XOR nums[i]'
          ],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'The loop visits positions $0$ to $n - 1$. Where does the number $n$ get in?',
          answer: 'Start with `ans = n`.',
          choices: [
            { text: 'Run the loop up to $n$', why: 'There is no `nums[n]` to read.' },
            { text: 'Start with `ans = 0`', why: 'Then $n$ is never included and its twin has nothing to cancel.' },
            { text: 'Start `ans` at $n$', why: 'That supplies the one number the positions miss.', right: true }
          ],
          code: [
            'n = length of nums',
            'ans = n',
            'for i from 0 to n - 1:',
            '  ans = ans XOR i XOR nums[i]'
          ],
          added: [0, 1]
        },
        {
          label: '5. The decision (order does not matter)',
          question: 'Does the value $2$ need to sit at position $2$ for the two to cancel?',
          answer: 'No. XOR gives the same result in any order.',
          choices: [
            { text: 'The list has to be sorted first', why: 'The result is the same for any order.' },
            { text: 'Order does not matter', why: 'A pair cancels however far apart they are.', right: true },
            { text: 'Only neighbours can cancel', why: 'XOR can be regrouped freely.' }
          ],
          code: [
            'n = length of nums',
            'ans = n',
            'for i from 0 to n - 1:',
            '  ans = ans XOR i XOR nums[i]',
            'return ans'
          ],
          added: [4]
        },
        {
          label: '6. The edges (0 or n missing)',
          question: 'What happens if $n$ itself is missing, or if $0$ is?',
          answer: 'If $n$ is missing, the starting $n$ survives. If $0$ is missing, everything else cancels and $0$ is left.',
          choices: [
            { text: 'Both are handled with no extra code', why: 'In each case the right number is what remains.', right: true },
            { text: '$n$ needs its own check after the loop', why: '`ans` started at $n$, so it is already covered.' },
            { text: '$0$ cannot be found this way', why: 'When all other numbers pair up, $0$ is what is left.' }
          ],
          code: [
            'n = length of nums',
            'ans = n',
            'for i from 0 to n - 1:',
            '  ans = ans XOR i XOR nums[i]',
            'return ans'
          ],
          added: [1, 2]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const look = asker(steps, () => ({ items: snap(), active: [], sorted: [] }));
        let ans = n;

        look(
          `Positions run only from 0 to ${n - 1}. What should ans start as?`,
          [
            pick('0', false, '', `Then ${n} is never mixed in.`),
            pick(`The first value, ${arr[0].val}`, false, '', 'That value is mixed in by the loop, so it would cancel itself.'),
            pick(`${n}`, true, `It is the one number from 0 to ${n} that no position supplies.`, '')
          ],
          'Choose the starting value.',
          { vars: { n } }
        );
        steps.push({
          items: snap(),
          say: `Start with $\\text{ans} = n = ${n}$ so that ${n} is part of the XOR.`,
          vars: { n, ans },
          pseudoLine: [0, 1],
          cppLine: [4, 5],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          note: `ans = ${n}`,
          special: {}
        });

        for (let i = 0; i < n; i++) {
          const prev = ans;
          if (i < 2) {
            const opts = [
              pick(`Both ${i} and ${arr[i].val}`, true, 'One is the position, one is the value. Each can cancel a twin.', ''),
              pick(`Only the value ${arr[i].val}`, false, '', 'The positions supply the full range, so they are needed too.'),
              pick(`Only the position ${i}`, false, '', 'Without the values nothing shows which number is absent.')
            ];
            look(
              `Position ${i} holds ${arr[i].val}. What gets XORed into ans on this turn?`,
              i === 0 ? [opts[1], opts[0], opts[2]] : [opts[2], opts[1], opts[0]],
              `Turn for position ${i}.`,
              { vars: { n, i, ans: prev }, active: [i], sorted: Array.from({ length: i }, (_, k) => k), pointers: { i } }
            );
          }
          ans = ans ^ i ^ arr[i].val;
          steps.push({
            items: snap(),
            say: `XOR in position ${i} and nums[${i}] = ${arr[i].val}: $${prev} \\oplus ${i} \\oplus ${arr[i].val} = ${ans}$.`,
            vars: { n, i, 'nums[i]': arr[i].val, ans },
            pseudoLine: [2, 3],
            cppLine: [6, 7],
            active: [i],
            compare: [],
            swapping: [],
            sorted: Array.from({ length: i + 1 }, (_, k) => k),
            pointers: { i },
            note: `${prev} XOR ${i} XOR ${arr[i].val} = ${ans}`,
            special: {}
          });
        }

        steps.push({
          items: snap(),
          say: `Every value in the list has cancelled its twin. Only ${ans} is left.`,
          vars: { n, ans },
          pseudoLine: 4,
          cppLine: 9,
          active: [],
          compare: [],
          swapping: [],
          sorted: Array.from({ length: n }, (_, k) => k),
          note: `Missing number = ${ans}`,
          special: {},
          result: ans
        });

        return steps;
      }
    }
  ],
  slips: [
    'Starting the XOR with $0$ instead of $n$, so $n$ is never included.',
    'Using a 32-bit `int` for `n * (n + 1)` in C++, which overflows once $n$ is above $46{,}340$.',
    'Trying candidates from $1$ to $n$, which misses the case where $0$ is absent.'
  ],
  quiz: [
    {
      q: 'The list is `[0]`. Which number is missing?',
      choices: [
        {
          text: '$0$',
          why: '$0$ is the one value in the list.'
        },
        {
          text: '$1$',
          why: 'With one item the full set is $0$ and $1$.',
          right: true
        },
        {
          text: 'None',
          why: 'The list has $1$ item but there are $2$ possible numbers.'
        }
      ]
    },
    {
      q: 'The list is `[2, 0, 3]`. What is missing?',
      choices: [
        {
          text: '$4$',
          why: 'With $3$ items the numbers only go up to $3$.'
        },
        {
          text: '$5$',
          why: '$5$ is the sum of the list, not the gap.'
        },
        {
          text: '$1$',
          why: 'The full total is $6$ and the list adds to $5$.',
          right: true
        }
      ]
    },
    {
      q: 'Every number from $0$ to $n - 1$ is in the list. What should the answer be?',
      choices: [
        {
          text: '$n$',
          why: 'The list has $n$ items, so the only number left in the range is $n$.',
          right: true
        },
        {
          text: '$-1$',
          why: 'Exactly one number is always missing.'
        },
        {
          text: '$0$',
          why: '$0$ is in the list.'
        }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'The sum and XOR ways look at each of the $n$ values once. Searching for every candidate takes $O(n^2)$.',
    space: '$O(1)$',
    spaceExplain: 'Each way keeps only a few numbers, however long the list is.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/find-missing-number',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/bit-manipulation/missing-number-solutions'
  }
};
