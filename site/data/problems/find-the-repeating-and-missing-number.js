import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'find-the-repeating-and-missing-number',
  topic: 'arrays',
  title: 'Find the repeating and missing number',
  summary: 'A list of $n$ numbers should hold each of $1$ to $n$ once, but one appears twice and one is missing; return `[repeating, missing]`.',
  defaultNumbers: [3, 1, 2, 5, 3, 6],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 3);
    const arr = Array.from({ length: n }, (_, i) => i + 1);
    const missIdx = Math.floor(Math.random() * n);
    let repIdx = Math.floor(Math.random() * (n - 1));
    if (repIdx >= missIdx) repIdx++;
    arr[missIdx] = arr[repIdx];
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  },
  expected(input) {
    const n = input.length;
    const cnt = new Array(n + 1).fill(0);
    for (const x of input) cnt[x]++;
    let rep = -1;
    let miss = -1;
    for (let v = 1; v <= n; v++) {
      if (cnt[v] === 2) rep = v;
      else if (cnt[v] === 0) miss = v;
    }
    return [rep, miss];
  },
  art: {
    // Shows: slots 1..6 where slot 3 holds two tiles (repeating) and slot 4 is empty (missing)
    why:
      box(16, 42, 26, 28, 'sage') +
      box(48, 42, 26, 28, 'sage') +
      box(80, 34, 26, 36, 'clay') +
      box(112, 42, 26, 28, 'sand') +
      box(144, 42, 26, 28, 'sage') +
      box(176, 42, 26, 28, 'sage') +
      label(29, 60, '1') +
      label(61, 60, '2') +
      label(93, 56, '3,3') +
      label(125, 60, '?') +
      label(157, 60, '5') +
      label(189, 60, '6') +
      L('M93 28Q109 12 125 36', 'stroke-dasharray="3 3"') +
      travel('M93 28Q109 12 125 36', 'clay', '2.8s') +
      label(110, 96, 'one doubled, one missing') +
      label(110, 116, 'spot both in O(1) space'),
    // Shows: two algebra scales (sum difference and square-sum difference) feeding into R and M
    story:
      box(18, 20, 82, 28, 'blue') +
      box(18, 62, 82, 28, 'sage') +
      label(59, 38, 'R - M = d1') +
      label(59, 80, 'R² - M² = d2') +
      L('M100 34H132M100 76H132M132 34V76M132 55H148') +
      box(148, 38, 56, 34, 'clay') +
      label(176, 59, 'R, M') +
      label(110, 114, 'two equations, two unknowns'),
    // Shows: one sum equation R - M = -1 with multiple pairs that fit, asking what extra clue is needed
    guess:
      box(30, 22, 160, 26, 'blue') +
      label(110, 39, 'sum(nums) - sum(1..n) = -1') +
      box(22, 66, 52, 24, 'sand') +
      box(84, 66, 52, 24, 'sand') +
      box(146, 66, 52, 24, 'sand') +
      label(48, 82, '(1, 2)?') +
      label(110, 82, '(3, 4)?') +
      label(172, 82, '(5, 6)?') +
      label(110, 114, 'is one sum enough?')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    int n = static_cast<int>(a.size());',
    '    vector<int> cnt(n + 1, 0);',
    '    for (int x : a) ++cnt[x];',
    '    int rep = -1, miss = -1;',
    '    for (int v = 1; v <= n; ++v) {',
    '      if (cnt[v] == 2) rep = v;',
    '      else if (cnt[v] == 0) miss = v;',
    '    }',
    '    return vector<int>{rep, miss};',
    '  };',
    '  vector<vector<int>> fixed = {',
    '    {1, 1},',
    '    {2, 2},',
    '    {3, 1, 2, 5, 3, 6},',
    '    {1, 2, 3, 4, 4},',
    '    {5, 4, 3, 2, 2},',
    '    {4, 3, 6, 2, 1, 1}',
    '  };',
    '  for (const auto& a : fixed) {',
    '    if (findMissingRepeatingNumbers(a) != ref(a)) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    int n = 2 + rand() % 80;',
    '    vector<int> a(n);',
    '    for (int i = 0; i < n; ++i) a[i] = i + 1;',
    '    int missIdx = rand() % n;',
    '    int repIdx = rand() % (n - 1);',
    '    if (repIdx >= missIdx) ++repIdx;',
    '    a[missIdx] = a[repIdx];',
    '    for (int i = n - 1; i > 0; --i) swap(a[i], a[rand() % (i + 1)]);',
    '    if (findMissingRepeatingNumbers(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Two unknown mistakes can be found with a couple of running totals instead of a whole table.',
    uses: [
      {
        title: 'Checking ticket numbers',
        detail: 'Tickets $1$ to $n$ are scanned in any order. One was scanned twice and one never.'
      },
      {
        title: 'Two clues for two unknowns',
        detail: 'The same habit helps in many puzzles: with two things unknown, find two separate facts about them.'
      }
    ]
  },
  story: {
    title: 'One clue is not enough',
    text: 'If only one number were missing, one total would reveal it. Here there are two unknowns, the repeated number $R$ and the missing number $M$. A single total only tells you how far apart they are. You need a second clue: the total of the squares, or a bit where the two numbers differ.'
  },
  guessFirst: {
    question: 'Tickets $1$ to $6$ should add to $21$. Yours add to $20$, because one ticket appears twice and one is absent. Do you know which two?',
    choices: [
      'No, only that the repeated one is $1$ smaller',
      [
        'Yes, ticket $1$ is missing',
        'The total is off by $1$, but that is a gap between two numbers, not a number.'
      ],
      [
        'Yes, $5$ is repeated and $6$ is missing',
        'That fits, but so do other pairs.'
      ]
    ],
    correctIndex: 0,
    explanation: 'Repeating $1$ and missing $2$ gives a total of $20$. So does repeating $3$ and missing $4$. One total leaves several pairs possible, so a second clue is needed.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'count-array',
      name: 'Count each number',
      wasteful: null,
      idea: 'Keep one counter for each number from $1$ to $n$. Count the list, then look for the counter at $2$ and the counter at $0$.',
      hasCallStack: false,
      pseudo: [
        'count = array of size n + 1 filled with 0',
        'for each x in nums:',
        '  count[x] = count[x] + 1',
        'repeating = -1, missing = -1',
        'for v from 1 to n:',
        '  if count[v] == 2: repeating = v',
        '  else if count[v] == 0: missing = v',
        'return [repeating, missing]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> findMissingRepeatingNumbers(const vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    vector<int> count(n + 1, 0);',
        '    for (int x : nums) {',
        '        ++count[x];',
        '    }',
        '    int repeating = -1, missing = -1;',
        '    for (int v = 1; v <= n; ++v) {',
        '        if (count[v] == 2) repeating = v;',
        '        else if (count[v] == 0) missing = v;',
        '    }',
        '    return {repeating, missing};',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You have numbered tickets $1$ to $6$, one doubled and one lost. How would you spot both with a pencil?',
          answer: 'Write the numbers down and tick one each time you see it.',
          choices: [
            { text: 'Tick each number as you see it', why: 'Two ticks means repeated, no tick means missing.', right: true },
            { text: 'Add up the tickets', why: 'One total cannot name two numbers.' },
            { text: 'Compare each ticket with the one next to it', why: 'The two copies need not be neighbours.' }
          ],
          code: [
            'tally counts of 1..n, then pick count == 2 and count == 0'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (tally loop & scan loop)',
          question: 'What are the two loops?',
          answer: 'One over the list to count, then one over the numbers $1$ to $n$ to read the counts.',
          choices: [
            { text: 'Count the list, then read the counts', why: 'A count is final only after the whole list has been read.', right: true },
            { text: 'Read the counts, then count the list', why: 'There is nothing to read before counting.' },
            { text: 'For each number, search the whole list', why: 'That reads the list $n$ times.' }
          ],
          code: [
            'for each x in nums:',
            '  increment count[x]',
            'for v from 1 to n:',
            '  check count[v] for 2 or 0'
          ],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You read the number $x$ in the first loop. What changes?',
          answer: '`count[x]` goes up by $1$.',
          choices: [
            { text: 'The next counter goes up', why: 'The counter must match the number you read.' },
            { text: '`count[x]` goes up by one', why: 'One more sighting of $x$.', right: true },
            { text: '`count[x]` becomes `x`', why: 'The counter holds how many times, not the number.' }
          ],
          code: [
            'for each x in nums:',
            '  count[x] = count[x] + 1',
            'for v from 1 to n:',
            '  if count[v] == 2: repeating = v',
            '  else if count[v] == 0: missing = v'
          ],
          added: [1, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'The numbers run from $1$ to $n$. How big should `count` be?',
          answer: 'Size $n + 1$, so that `count[n]` exists. Slot $0$ is simply unused.',
          choices: [
            { text: 'Size $n + 1$', why: 'Each number can then use its own value as the slot.', right: true },
            { text: 'Size $n$', why: 'The last slot would be $n - 1$, and number $n$ would fall outside.' },
            { text: 'Size $2$', why: 'Every number needs its own counter.' }
          ],
          code: [
            'count = array of size n + 1 filled with 0',
            'for each x in nums:',
            '  count[x] = count[x] + 1',
            'repeating = -1, missing = -1',
            'for v from 1 to n:',
            '  if count[v] == 2: repeating = v',
            '  else if count[v] == 0: missing = v'
          ],
          added: [0, 3]
        },
        {
          label: '5. The decision (exact counts)',
          question: 'While reading the counts, you see `count[4]` is $1$. What does it mean?',
          answer: 'Nothing special: $4$ appears once, as it should. Only $2$ and $0$ matter.',
          choices: [
            { text: '$4$ is fine, move on', why: 'One copy is normal.', right: true },
            { text: '$4$ is the repeated number', why: 'Repeated means a count of $2$.' },
            { text: '$4$ is the missing number', why: 'Missing means a count of $0$.' }
          ],
          code: [
            'count = array of size n + 1 filled with 0',
            'for each x in nums:',
            '  count[x] = count[x] + 1',
            'repeating = -1, missing = -1',
            'for v from 1 to n:',
            '  if count[v] == 2: repeating = v',
            '  else if count[v] == 0: missing = v'
          ],
          added: [5, 6]
        },
        {
          label: '6. The edges (bounds & return order)',
          question: 'Where does the reading loop start and stop, and in what order is the answer?',
          answer: 'From $1$ to $n$ inclusive. Return the repeated number first, then the missing one.',
          choices: [
            { text: 'From $1$ to $n - 1$', why: 'The number $n$ could be the answer.' },
            { text: 'From $1$ to $n$, repeated one first', why: 'That covers every real number once.', right: true },
            { text: 'From $0$ to $n - 1$', why: 'Slot $0$ has count $0$ and would look missing, and $n$ is skipped.' }
          ],
          code: [
            'count = array of size n + 1 filled with 0',
            'for each x in nums:',
            '  count[x] = count[x] + 1',
            'repeating = -1, missing = -1',
            'for v from 1 to n:',
            '  if count[v] == 2: repeating = v',
            '  else if count[v] == 0: missing = v',
            'return [repeating, missing]'
          ],
          added: [7]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const count = new Array(n + 1).fill(0);
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        const countTray = (activeVal = -1) => ({
          label: 'count[1..n]',
          items: Array.from({ length: n }, (_, k) => ({
            id: `c-${k + 1}`,
            val: `${k + 1}:${count[k + 1]}`
          })),
          active: activeVal >= 1 ? [activeVal - 1] : []
        });

        steps.push({
          items: snap(),
          trays: [countTray()],
          say: `Make one counter for each number from 1 to ${n}, all at 0.`,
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
          const x = arr[i].val;
          count[x]++;
          steps.push({
            items: snap(),
            trays: [countTray(x)],
            say: `Read ${x}. Its count is now ${count[x]}.`,
            vars: { i, x, count: count[x] },
            pseudoLine: 2,
            cppLine: 7,
            active: [i],
            compare: [],
            swapping: [],
            sorted: [],
            special: {},
            pointers: { i }
          });
        }

        let rep = -1;
        let miss = -1;
        for (let v = 1; v <= n; v++) {
          if (v <= 3) {
            const c = count[v];
            steps.push({
              items: snap(),
              trays: [countTray(v)],
              say: `Check the number ${v}. Its counter is in the lower row.`,
              ask: {
                q: `The counter for ${v} reads ${c}. What does that make ${v}?`,
                choices: [
                  { text: 'The missing number', why: c === 0 ? 'It never appeared.' : 'It did appear.', right: c === 0 },
                  { text: 'A normal number, so move on', why: c === 1 ? 'Appearing once is exactly right.' : 'A normal number appears exactly once.', right: c === 1 },
                  { text: 'The repeated number', why: c === 2 ? 'It appeared twice.' : 'It did not appear twice.', right: c === 2 }
                ]
              },
              vars: { v },
              pseudoLine: 4,
              cppLine: 10,
              active: [],
              compare: [],
              swapping: [],
              sorted: [],
              special: {}
            });
          }
          if (count[v] === 2) rep = v;
          else if (count[v] === 0) miss = v;
          if (count[v] !== 1) {
            steps.push({
              items: snap(),
              trays: [countTray(v)],
              say: count[v] === 2
                ? `${v} appears twice, so it is the repeated number.`
                : `${v} never appears, so it is the missing number.`,
              vars: { v, repeating: rep, missing: miss },
              pseudoLine: count[v] === 2 ? 5 : 6,
              cppLine: count[v] === 2 ? 11 : 12,
              active: [],
              compare: [],
              swapping: [],
              sorted: [],
              special: {}
            });
          }
        }

        const foundIdx = [];
        for (let i = 0; i < n; i++) {
          if (arr[i].val === rep) foundIdx.push(i);
        }

        steps.push({
          items: snap(),
          trays: [countTray()],
          say: `Done. Repeated: ${rep}, missing: ${miss}. Return [${rep}, ${miss}].`,
          vars: { repeating: rep, missing: miss },
          pseudoLine: 7,
          cppLine: 14,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          found: foundIdx,
          special: {},
          result: [rep, miss]
        });

        return steps;
      }
    },
    {
      id: 'sum-equations',
      name: 'Sums and squares',
      wasteful: 'The table of counts needs a slot for every number, when two running totals are enough.',
      idea: 'Compare the list total with the total $1$ to $n$ should give. Do the same with the squares. The two gaps together tell you both numbers.',
      hasCallStack: false,
      pseudo: [
        'S = 0, S2 = 0',
        'for each x in nums:',
        '  S = S + x',
        '  S2 = S2 + x * x',
        'Sn = n * (n + 1) / 2',
        'S2n = n * (n + 1) * (2 * n + 1) / 6',
        'd1 = S - Sn            // R - M',
        'd2 = S2 - S2n          // R^2 - M^2',
        'sumRM = d2 / d1        // R + M',
        'repeating = (d1 + sumRM) / 2',
        'missing = repeating - d1',
        'return [repeating, missing]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> findMissingRepeatingNumbers(const vector<int>& nums) {',
        '    long long n = static_cast<long long>(nums.size());',
        '    long long S = 0, S2 = 0;',
        '    for (int x : nums) {',
        '        S += x;',
        '        S2 += 1LL * x * x;',
        '    }',
        '    long long Sn = n * (n + 1) / 2;',
        '    long long S2n = n * (n + 1) * (2 * n + 1) / 6;',
        '    long long d1 = S - Sn;',
        '    long long d2 = S2 - S2n;',
        '    long long sumRM = d2 / d1;',
        '    long long repeating = (d1 + sumRM) / 2;',
        '    long long missing = repeating - d1;',
        '    return {static_cast<int>(repeating), static_cast<int>(missing)};',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Call the repeated number $R$ and the missing one $M$. What could two totals tell you?',
          answer: 'The gap in the sums gives $R - M$. The gap in the sums of squares gives $R^2 - M^2$. Together they fix both.',
          choices: [
            { text: 'Two facts about $R$ and $M$, enough to solve', why: 'Two unknowns need two separate facts.', right: true },
            { text: 'The same fact twice', why: 'Squares grow differently from plain sums, so the second fact is new.' },
            { text: 'Only which one is larger', why: 'They give the exact numbers.' }
          ],
          code: [
            'use sum and sum-of-squares differences to solve for R and M'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (single accumulation loop)',
          question: 'How many walks over the list do you need?',
          answer: 'One. Both totals, `S` and `S2`, can be built at the same time.',
          choices: [
            { text: 'One', why: 'Each item feeds both totals on the same visit.', right: true },
            { text: 'Two, one for each total', why: 'Both can be updated as each item is read.' },
            { text: 'One for each number from $1$ to $n$', why: 'The expected totals come from a formula.' }
          ],
          code: [
            'for each x in nums:',
            '  add x to S and x * x to S2',
            'solve for repeating and missing from S, S2, Sn, S2n'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You read $x$. What gets updated?',
          answer: '`S` grows by $x$, and `S2` grows by $x \\times x$. The expected totals are $S_n = n(n + 1)/2$ and $S_{2n} = n(n + 1)(2n + 1)/6$.',
          choices: [
            { text: '`S` grows by $x \\times x$', why: '`S` is the plain total.' },
            { text: '`S` by $x$ and `S2` by $x \\times x$', why: 'One plain total and one total of squares.', right: true },
            { text: '`S2` grows by $2x$', why: '$2x$ is twice $x$, not its square.' }
          ],
          code: [
            'for each x in nums:',
            '  S = S + x',
            '  S2 = S2 + x * x',
            'Sn = n * (n + 1) / 2',
            'S2n = n * (n + 1) * (2 * n + 1) / 6'
          ],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'After the loop, which two differences do you need?',
          answer: '`d1 = S - Sn`, which is $R - M$, and `d2 = S2 - S2n`, which is $R^2 - M^2$.',
          choices: [
            { text: '`S - Sn` and `S2 - S2n`', why: 'All the normal numbers cancel, leaving only $R$ and $M$.', right: true },
            { text: '`S + Sn` and `S2 + S2n`', why: 'Adding keeps all the normal numbers instead of cancelling them.' },
            { text: '`S2 - S` and `S2n - Sn`', why: 'That mixes squares with plain values.' }
          ],
          code: [
            'S = 0, S2 = 0',
            'for each x in nums:',
            '  S = S + x',
            '  S2 = S2 + x * x',
            'Sn = n * (n + 1) / 2',
            'S2n = n * (n + 1) * (2 * n + 1) / 6',
            'd1 = S - Sn            // R - M',
            'd2 = S2 - S2n          // R^2 - M^2'
          ],
          added: [0, 6, 7]
        },
        {
          label: '5. The decision (algebraic cancellation)',
          question: 'You know $R - M = -2$ and $R^2 - M^2 = -16$. Since $R^2 - M^2 = (R - M)(R + M)$, what is $R$?',
          answer: '$R + M = -16 / -2 = 8$. Then $R = (-2 + 8) / 2 = 3$ and $M = 5$.',
          choices: [
            { text: '$3$', why: '$R + M$ is $8$ and $R - M$ is $-2$.', right: true },
            { text: '$5$', why: 'That is $M$, the missing one.' },
            { text: '$8$', why: 'That is the two added together.' }
          ],
          code: [
            'S = 0, S2 = 0',
            'for each x in nums:',
            '  S = S + x',
            '  S2 = S2 + x * x',
            'Sn = n * (n + 1) / 2',
            'S2n = n * (n + 1) * (2 * n + 1) / 6',
            'd1 = S - Sn            // R - M',
            'd2 = S2 - S2n          // R^2 - M^2',
            'sumRM = d2 / d1        // R + M',
            'repeating = (d1 + sumRM) / 2',
            'missing = repeating - d1'
          ],
          added: [8, 9, 10]
        },
        {
          label: '6. The edges (64-bit arithmetic & non-zero divisor)',
          question: 'Why is dividing by `d1` safe, and why use `long long`?',
          answer: '$R$ and $M$ are different, so `d1` is never $0$. The formulas make big numbers, which need the bigger type.',
          choices: [
            { text: 'The list is sorted', why: 'Order makes no difference to totals.' },
            { text: '$R$ and $M$ differ, so `d1` is not zero', why: 'A difference of two different numbers is never $0$.', right: true },
            { text: '`d1` is positive, so it is safe', why: '`d1` can be negative. It just cannot be zero.' }
          ],
          code: [
            'S = 0, S2 = 0',
            'for each x in nums:',
            '  S = S + x',
            '  S2 = S2 + x * x',
            'Sn = n * (n + 1) / 2',
            'S2n = n * (n + 1) * (2 * n + 1) / 6',
            'd1 = S - Sn            // R - M',
            'd2 = S2 - S2n          // R^2 - M^2',
            'sumRM = d2 / d1        // R + M',
            'repeating = (d1 + sumRM) / 2',
            'missing = repeating - d1',
            'return [repeating, missing]'
          ],
          added: [11]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        let S = 0;
        let S2 = 0;

        steps.push({
          items: snap(),
          say: 'S will hold the total of the list and S2 the total of the squares. Both start at 0.',
          vars: { n, S: 0, S2: 0 },
          pseudoLine: 0,
          cppLine: 5,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        steps.push({
          items: snap(),
          say: `The first number is ${arr[0].val}.`,
          ask: {
            q: `You read ${arr[0].val}. You keep S, the total, and S2, the total of squares. What do you add?`,
            choices: [
              { text: 'x to S and also x to S2', why: 'Then both totals would tell you the same thing.' },
              { text: 'x to S and x × x to S2', why: 'One total of values and one total of squares.', right: true },
              { text: 'x × x to S and x × x to S2', why: 'You would lose the plain total.' }
            ]
          },
          vars: { x: arr[0].val, S, S2 },
          pseudoLine: 1,
          cppLine: 6,
          active: [0],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          pointers: { i: 0 }
        });

        for (let i = 0; i < n; i++) {
          const x = arr[i].val;
          S += x;
          S2 += x * x;
          steps.push({
            items: snap(),
            say: `Read ${x}: S becomes ${S}. Its square is ${x * x}, so S2 becomes ${S2}.`,
            vars: { i, x, S, S2 },
            pseudoLine: [2, 3],
            cppLine: [7, 8],
            active: [i],
            compare: [],
            swapping: [],
            sorted: [],
            special: {},
            pointers: { i }
          });
        }

        const Sn = (n * (n + 1)) / 2;
        const S2n = (n * (n + 1) * (2 * n + 1)) / 6;
        const d1 = S - Sn;
        const d2 = S2 - S2n;
        steps.push({
          items: snap(),
          say: `A perfect list would give S = ${Sn} and S2 = ${S2n}. So R - M = ${d1} and R² - M² = ${d2}.`,
          ask: {
            q: `R - M is ${d1} and R² - M² is ${d2}. How do you get R + M?`,
            choices: [
              { text: 'Subtract the first from the second', why: 'The second gap is a product, so subtracting does not undo it.' },
              { text: 'Multiply the two together', why: 'That moves further away from R + M.' },
              { text: 'Divide the second by the first', why: 'R² - M² equals (R - M) times (R + M).', right: true }
            ]
          },
          vars: { Sn, S2n, d1, d2 },
          note: `R - M = ${d1},  R² - M² = ${d2}`,
          pseudoLine: [4, 5, 6, 7],
          cppLine: [10, 11, 12, 13],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        const sumRM = d2 / d1;
        const rep = (d1 + sumRM) / 2;
        const miss = rep - d1;

        const foundIdx = [];
        for (let i = 0; i < n; i++) {
          if (arr[i].val === rep) foundIdx.push(i);
        }

        steps.push({
          items: snap(),
          say: `R + M = ${d2} / ${d1} = ${sumRM}. So the repeated number is (${d1} + ${sumRM}) / 2 = ${rep} and the missing one is ${miss}.`,
          vars: { sumRM, repeating: rep, missing: miss },
          note: `R = ${rep},  M = ${miss}`,
          pseudoLine: [8, 9, 10, 11],
          cppLine: [14, 15, 16, 17],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          found: foundIdx,
          special: {},
          result: [rep, miss]
        });

        return steps;
      }
    },
    {
      id: 'xor-split',
      name: 'XOR bit split',
      wasteful: 'The squares grow fast, and for very large $n$ the totals no longer fit even in 64 bits.',
      idea: 'XOR (written `^`) compares bits, and equal numbers cancel to $0$. XOR the list with $1$ to $n$ to get $R \\oplus M$, use one bit where they differ to split everything into two groups, and each group cancels down to one of the two.',
      hasCallStack: false,
      pseudo: [
        'xr = 0',
        'for i from 0 to n - 1: xr = xr ^ nums[i] ^ (i + 1)',
        'bit = xr & -xr',
        'b0 = 0, b1 = 0',
        'for each x in nums:',
        '  if (x & bit) != 0: b1 = b1 ^ x else: b0 = b0 ^ x',
        'for v from 1 to n:',
        '  if (v & bit) != 0: b1 = b1 ^ v else: b0 = b0 ^ v',
        'count = number of times b1 appears in nums',
        'if count == 2: return [b1, b0]',
        'return [b0, b1]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> findMissingRepeatingNumbers(const vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    int xr = 0;',
        '    for (int i = 0; i < n; ++i) {',
        '        xr ^= nums[i] ^ (i + 1);',
        '    }',
        '    int bit = xr & -xr;',
        '    int b0 = 0, b1 = 0;',
        '    for (int x : nums) {',
        '        if (x & bit) b1 ^= x;',
        '        else b0 ^= x;',
        '    }',
        '    for (int v = 1; v <= n; ++v) {',
        '        if (v & bit) b1 ^= v;',
        '        else b0 ^= v;',
        '    }',
        '    int cnt = 0;',
        '    for (int x : nums) if (x == b1) ++cnt;',
        '    if (cnt == 2) return {b1, b0};',
        '    return {b0, b1};',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'With XOR, two equal numbers cancel to $0$. What is left if you XOR the whole list and every number from $1$ to $n$ together?',
          answer: 'Only $R \\oplus M$, the XOR of the repeated and the missing number.',
          choices: [
            { text: '$R \\oplus M$', why: 'Every normal number appears twice and cancels.', right: true },
            { text: 'Zero', why: 'Two numbers do not pair up: $R$ shows three times and $M$ once.' },
            { text: '$R + M$', why: 'XOR does not add.' }
          ],
          code: [
            'XOR all values with 1..n to get R ^ M, split by a differing bit to isolate R and M'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (XOR pass, bucket pass, identify pass)',
          question: '$R \\oplus M$ mixes the two. What must you do to separate them?',
          answer: 'Pick a bit that is $1$ in it. $R$ and $M$ differ there, so split all numbers by that bit and XOR each group.',
          choices: [
            { text: 'Split every number by one differing bit', why: '$R$ and $M$ land in different groups.', right: true },
            { text: 'XOR the whole lot once more', why: 'That just gives back what you had, or zero.' },
            { text: 'Sort the list first', why: 'Order makes no difference to XOR.' }
          ],
          code: [
            'for i from 0 to n - 1: xr = xr ^ nums[i] ^ (i + 1)',
            'split nums and 1..n into buckets b0 and b1 by a differing bit',
            'check which of b0, b1 appears twice in nums'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you pick a differing bit, and where does each number go?',
          answer: '`bit = xr & -xr` keeps the lowest $1$ of `xr`. Numbers with that bit go into `b1`, the rest into `b0`.',
          choices: [
            { text: 'Put odd positions in `b1`', why: 'The split must depend on the value, so that equal values stay together.' },
            { text: 'By whether they have the chosen bit', why: 'Equal numbers always go the same way, so they still cancel.', right: true },
            { text: 'Take the highest number as the bit', why: 'You need a single bit, not a number from the list.' }
          ],
          code: [
            'for i from 0 to n - 1: xr = xr ^ nums[i] ^ (i + 1)',
            'bit = xr & -xr',
            'for each x in nums:',
            '  if (x & bit) != 0: b1 = b1 ^ x else: b0 = b0 ^ x',
            'for v from 1 to n:',
            '  if (v & bit) != 0: b1 = b1 ^ v else: b0 = b0 ^ v'
          ],
          added: [1, 2, 3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do `xr`, `b0` and `b1` start at?',
          answer: 'All at $0$, because XOR with $0$ changes nothing.',
          choices: [
            { text: 'All at $0$', why: '$0$ is the neutral start for XOR.', right: true },
            { text: 'All at $1$', why: 'That would flip a bit in the result.' },
            { text: 'At the first item of the list', why: 'That item would then be counted twice.' }
          ],
          code: [
            'xr = 0',
            'for i from 0 to n - 1: xr = xr ^ nums[i] ^ (i + 1)',
            'bit = xr & -xr',
            'b0 = 0, b1 = 0',
            'for each x in nums:',
            '  if (x & bit) != 0: b1 = b1 ^ x else: b0 = b0 ^ x',
            'for v from 1 to n:',
            '  if (v & bit) != 0: b1 = b1 ^ v else: b0 = b0 ^ v'
          ],
          added: [0, 3]
        },
        {
          label: '5. The decision (telling repeating from missing)',
          question: 'The two groups leave you `b0` and `b1`. How do you know which one repeated?',
          answer: 'Look for `b1` in the list. If it appears twice it is $R$, otherwise `b0` is $R$.',
          choices: [
            { text: 'Look for one of them in the list', why: 'Its count settles which is which.', right: true },
            { text: 'The bigger one is the repeated one', why: 'The repeated number can be smaller or bigger.' },
            { text: '`b1` is always the repeated one', why: 'The bit only says they differ, not which is which.' }
          ],
          code: [
            'xr = 0',
            'for i from 0 to n - 1: xr = xr ^ nums[i] ^ (i + 1)',
            'bit = xr & -xr',
            'b0 = 0, b1 = 0',
            'for each x in nums:',
            '  if (x & bit) != 0: b1 = b1 ^ x else: b0 = b0 ^ x',
            'for v from 1 to n:',
            '  if (v & bit) != 0: b1 = b1 ^ v else: b0 = b0 ^ v',
            'count = number of times b1 appears in nums',
            'if count == 2: return [b1, b0]'
          ],
          added: [8, 9]
        },
        {
          label: '6. The edges (why bit is always non-zero & zero overflow)',
          question: 'Can `bit` ever be $0$, and can these numbers overflow?',
          answer: '$R$ and $M$ differ, so `xr` is never $0$. XOR never needs more bits than the numbers already have.',
          choices: [
            { text: 'XOR overflows for large $n$', why: 'XOR does not carry, so it cannot grow.' },
            { text: 'Neither can happen', why: 'Different numbers have a differing bit, and XOR does not carry.', right: true },
            { text: '`bit` is $0$ when $R < M$', why: 'Which is larger does not matter; they still differ somewhere.' }
          ],
          code: [
            'xr = 0',
            'for i from 0 to n - 1: xr = xr ^ nums[i] ^ (i + 1)',
            'bit = xr & -xr',
            'b0 = 0, b1 = 0',
            'for each x in nums:',
            '  if (x & bit) != 0: b1 = b1 ^ x else: b0 = b0 ^ x',
            'for v from 1 to n:',
            '  if (v & bit) != 0: b1 = b1 ^ v else: b0 = b0 ^ v',
            'count = number of times b1 appears in nums',
            'if count == 2: return [b1, b0]',
            'return [b0, b1]'
          ],
          added: [10]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        let xr = 0;
        steps.push({
          items: snap(),
          say: 'Start with xr = 0. You will XOR in every item of the list, and every number from 1 to n.',
          ask: {
            q: 'A normal number turns up once in the list and once in 1 to n. What does XOR do with those two copies?',
            choices: [
              { text: 'They cancel to 0', why: 'Any number XOR itself is 0.', right: true },
              { text: 'They add up to twice the number', why: 'XOR does not add.' },
              { text: 'One copy is left over', why: 'Both copies go, leaving nothing of that number.' }
            ]
          },
          vars: { n, xr: 0 },
          pseudoLine: 0,
          cppLine: 5,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n; i++) {
          xr ^= arr[i].val ^ (i + 1);
          steps.push({
            items: snap(),
            say: `XOR in the item ${arr[i].val} and the number ${i + 1}. Now xr = ${xr}.`,
            vars: { i, xr },
            pseudoLine: 1,
            cppLine: 7,
            active: [i],
            compare: [],
            swapping: [],
            sorted: [],
            special: {},
            pointers: { i }
          });
        }

        const bit = xr & -xr;
        steps.push({
          items: snap(),
          say: `All normal numbers cancelled, so xr = R ^ M = ${xr}. Its lowest 1 bit has value ${bit}: R and M differ there.`,
          vars: { xr, bit },
          note: `R ^ M = ${xr},  differing bit = ${bit}`,
          pseudoLine: 2,
          cppLine: 9,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        let b0 = 0;
        let b1 = 0;
        for (let i = 0; i < n; i++) {
          const x = arr[i].val;
          if ((x & bit) !== 0) b1 ^= x;
          else b0 ^= x;
        }
        steps.push({
          items: snap(),
          say: `Split the list by that bit and XOR each group: b0 = ${b0}, b1 = ${b1}.`,
          vars: { bit, b0, b1 },
          pseudoLine: [4, 5],
          cppLine: [11, 12, 13],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let v = 1; v <= n; v++) {
          if ((v & bit) !== 0) b1 ^= v;
          else b0 ^= v;
        }
        steps.push({
          items: snap(),
          say: `Now XOR 1 to ${n} into the same two groups. What is left: b0 = ${b0}, b1 = ${b1}.`,
          ask: {
            q: `The two numbers are ${b0} and ${b1}. How do you find out which one is repeated?`,
            choices: [
              { text: 'Take the bigger one', why: 'The repeated number may be the smaller one.' },
              { text: `Count how often ${b1} is in the list`, why: 'Twice means it repeated, otherwise the other one did.', right: true },
              { text: `Take ${b1}, the group with the bit`, why: 'The bit only tells the two apart. It does not say which repeated.' }
            ]
          },
          vars: { bit, b0, b1 },
          note: `{R, M} = {${b0}, ${b1}}`,
          pseudoLine: [6, 7],
          cppLine: [15, 16, 17],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        let cnt = 0;
        for (const it of arr) if (it.val === b1) cnt++;
        const rep = cnt === 2 ? b1 : b0;
        const miss = cnt === 2 ? b0 : b1;
        const foundIdx = [];
        for (let i = 0; i < n; i++) {
          if (arr[i].val === rep) foundIdx.push(i);
        }

        steps.push({
          items: snap(),
          say: `${b1} appears ${cnt} time(s) in the list, so the repeated number is ${rep} and the missing one is ${miss}.`,
          vars: { b0, b1, countOfB1: cnt, repeating: rep, missing: miss },
          pseudoLine: cnt === 2 ? 9 : 10,
          cppLine: cnt === 2 ? 21 : 22,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          found: foundIdx,
          special: {},
          result: [rep, miss]
        });

        return steps;
      }
    }
  ],
  slips: [
    'Doing $n(n + 1)(2n + 1)$ in a 32-bit `int`, which overflows once $n$ is a little over $1000$.',
    'Returning `[missing, repeating]` instead of `[repeating, missing]`.',
    'In the XOR method, forgetting to XOR the numbers $1$ to $n$ into the two groups as well.'
  ],
  quiz: [
    {
      q: 'What does the list `[1, 1]` give?',
      choices: [
        { text: '`[2, 1]`', why: 'That is the wrong way round: $1$ is the repeated one.' },
        { text: '`[1, 2]`', why: '$1$ appears twice and $2$ is absent.', right: true },
        { text: '`[1, 1]`', why: 'The missing number cannot be the one that is there twice.' }
      ]
    },
    {
      q: 'What does the list `[2, 3, 2]` give?',
      choices: [
        { text: '`[2, 1]`', why: '$2$ appears twice and $1$ is absent.', right: true },
        { text: '`[1, 2]`', why: 'The repeated number comes first.' },
        { text: '`[2, 4]`', why: 'With three items, the numbers only go up to $3$.' }
      ]
    },
    {
      q: 'A list adds up to $2$ less than $1 + 2 + \\dots + n$. What do you know?',
      choices: [
        { text: 'The missing number is $2$ bigger than the repeated one', why: 'Losing $M$ and gaining $R$ changes the total by $R - M = -2$.', right: true },
        { text: 'The number $2$ is missing', why: 'The $2$ is a difference, not one of the numbers.' },
        { text: 'The repeated number is $2$ bigger than the missing one', why: 'Then the total would be too high, not too low.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: '$n$ is the length of the list. Both the sum method and the XOR method walk it a fixed number of times.',
    space: '$O(1)$',
    spaceExplain: 'Only a few running numbers are kept.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/find-the-repeating-and-missing-number',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/find-the-missing-and-repeating-numbers-in-an-array'
  }
};
