import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'maximum-product-subarray-in-an-array',
  topic: 'arrays',
  title: 'Maximum Product Subarray in an Array',
  summary: 'Find the largest product (all numbers multiplied together) of any run of neighbouring numbers in a list that may hold positives, negatives and zeros.',
  defaultNumbers: [2, -3, 0, -2, -4, 3],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 3);
    if (Math.random() < 0.2) {
      return Array.from({ length: n }, () => (Math.random() < 0.35 ? 0 : -(1 + Math.floor(Math.random() * 3))));
    }
    return Array.from({ length: n }, () => Math.floor(Math.random() * 9) - 4);
  },
  expected(input) {
    if (!input.length) return 0;
    let best = -Infinity;
    for (let i = 0; i < input.length; i++) {
      let prod = 1;
      for (let j = i; j < input.length; j++) {
        prod *= input[j];
        if (prod === 0) prod = 0;
        if (prod > best) best = prod;
      }
    }
    return best === 0 ? 0 : best;
  },
  art: {
    // Shows: two crossing curves (curMax and curMin) swapping places when hitting a negative number
    why:
      L('M24 34H102L134 80H196') +
      L('M24 80H102L134 34H196', 'stroke-dasharray="3 3"') +
      dot(118, 57, 'clay', 4.5) +
      travel('M24 80H102L134 34H196', 'sage', '3.0s') +
      label(58, 26, 'curMax') +
      label(58, 96, 'curMin') +
      label(118, 18, 'hit x < 0') +
      label(166, 26, 'new max!') +
      label(110, 118, 'a negative flips min into max'),
    // Shows: a zero wall splitting the array into independent prefix and suffix segments
    story:
      box(18, 36, 30, 26, 'blue') +
      box(52, 36, 30, 26, 'blue') +
      box(94, 30, 32, 38, 'clay') +
      box(138, 36, 30, 26, 'sage') +
      box(172, 36, 30, 26, 'sage') +
      label(33, 53, '2') +
      label(67, 53, '-3') +
      label(110, 53, '0') +
      label(153, 53, '-2') +
      label(187, 53, '-4') +
      L('M20 26H80M140 26H200') +
      label(110, 92, 'zeros split the array into islands') +
      label(110, 112, 'best slice is a prefix or suffix'),
    // Shows: [-2, -3, -4] with a question mark asking why dropping the negative running product fails
    guess:
      box(30, 34, 44, 30, 'clay') +
      box(88, 34, 44, 30, 'clay') +
      box(146, 34, 44, 30, 'clay') +
      label(52, 53, '-2') +
      label(110, 53, '3') +
      label(168, 53, '-4') +
      L('M52 70Q110 92 168 70', 'stroke-dasharray="3 3"') +
      label(110, 108, 'why can we not drop -6?')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <climits>',
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    if (a.empty()) return 0LL;',
    '    long long best = LLONG_MIN;',
    '    int n = static_cast<int>(a.size());',
    '    for (int i = 0; i < n; ++i) {',
    '      long long p = 1;',
    '      for (int j = i; j < n; ++j) {',
    '        p *= a[j];',
    '        if (p > best) best = p;',
    '      }',
    '    }',
    '    return best;',
    '  };',
    '  vector<vector<int>> fixed = {',
    '    {-5},',
    '    {0},',
    '    {-2, 0, -1},',
    '    {0, 0, 0},',
    '    {2, 3, -2, 4},',
    '    {-2, 3, -4},',
    '    {2, -3, 0, -2, -4, 3},',
    '    {-1, -2, -3, -4}',
    '  };',
    '  for (const auto& a : fixed) {',
    '    if (maxProduct(a) != ref(a)) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    int n = 1 + rand() % 12;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = rand() % 9 - 4;',
    '    if (maxProduct(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'With multiplying, a very bad running result can turn into the best one in a single step, so you cannot throw it away.',
    uses: [
      {
        title: 'Changes that multiply',
        detail: 'When each step scales a value up, down or flips its sign, the best stretch needs both extremes to be watched.'
      },
      {
        title: 'Keeping two facts',
        detail: 'It is a clear case where one remembered value is not enough, and two are.'
      }
    ]
  },
  story: {
    title: 'Why this is not the sum problem',
    text: 'With sums, a negative total never helps what comes next. With products it can: $-6$ becomes $24$ when it meets $-4$. Inside a stretch with no zeros, an even number of negatives makes the whole stretch positive. With an odd number, you drop one end up to a negative. So the best run starts or ends at an edge of the stretch.'
  },
  guessFirst: {
    question: 'Your score is multiplied each round: first by $-2$, then by $3$, then by $-4$. You may keep any run of neighbouring rounds. After two rounds you stand at $-6$. Should you give up on it?',
    choices: [
      [
        'Yes, start again from the $3$',
        'Then the best you reach is $3$.'
      ],
      'No, the next $-4$ turns it into $24$',
      [
        'Yes, a negative score can only get worse',
        'Multiplying by a negative number flips the sign.'
      ]
    ],
    correctIndex: 1,
    explanation: 'All three rounds give $(-2) \\times 3 \\times (-4) = 24$. A method that keeps only the biggest product so far forgets the $-6$ and misses it.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'brute',
      name: 'All subarrays',
      wasteful: null,
      idea: 'Try every starting position $i$, grow the run one number at a time while multiplying, and keep the largest product seen.',
      hasCallStack: false,
      pseudo: [
        'best = -infinity',
        'for i from 0 to n - 1:',
        '  prod = 1',
        '  for j from i to n - 1:',
        '    prod = prod * nums[j]',
        '    best = max(best, prod)',
        'return best'
      ],
      cpp: [
        '#include <vector>',
        '#include <climits>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'long long maxProduct(const vector<int>& nums) {',
        '    if (nums.empty()) return 0;',
        '    int n = static_cast<int>(nums.size());',
        '    long long best = LLONG_MIN;',
        '    for (int i = 0; i < n; ++i) {',
        '        long long prod = 1;',
        '        for (int j = i; j < n; ++j) {',
        '            prod *= nums[j];',
        '            best = max(best, prod);',
        '        }',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Signs can flip your result at any moment. What plan is sure to find the best run anyway?',
          answer: 'Multiply out every run of neighbours and keep the largest.',
          choices: [
            { text: 'Multiply every run and keep the largest', why: 'Every run is checked, so a flip cannot surprise you.', right: true },
            { text: 'Multiply only the positive numbers', why: 'Two negatives together can be very valuable.' },
            { text: 'Multiply the whole list', why: 'A zero or a single negative can spoil the whole list.' }
          ],
          code: [
            'compute the product of every slice nums[i..j] and keep the largest'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (nested loops)',
          question: 'A run goes from position $i$ to position $j$. How do you visit them all?',
          answer: 'One loop over the start $i$, and inside it one over the end $j$.',
          choices: [
            { text: 'Two loops, both starting at $0$', why: 'Many runs would have their end before their start.' },
            { text: 'A loop for $i$, inside it $j$ from $i$', why: 'Every run comes up exactly once.', right: true },
            { text: 'One loop with $j = i + 1$', why: 'Only runs of two would be tried.' }
          ],
          code: [
            'for i from 0 to n - 1:',
            '  for j from i to n - 1:',
            '    multiply nums[j] into running product and update best'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You have the product from $i$ to $j - 1$. What is the product from $i$ to $j$?',
          answer: 'The old product times `nums[j]`. Each new start begins at $1$.',
          choices: [
            { text: 'The old product times `nums[j]`', why: 'One multiplication per new run.', right: true },
            { text: 'The old product plus `nums[j]`', why: 'This task multiplies.' },
            { text: 'Multiply again from $i$', why: 'Correct, but it repeats work.' }
          ],
          code: [
            'for i from 0 to n - 1:',
            '  prod = 1',
            '  for j from i to n - 1:',
            '    prod = prod * nums[j]',
            '    update best with prod'
          ],
          added: [1, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What should `best` start at?',
          answer: 'Below every possible product, so that a negative answer can still win.',
          choices: [
            { text: 'Lower than any product', why: 'The first run always replaces it.', right: true },
            { text: '$0$', why: 'For `[-5]` you would answer $0$.' },
            { text: '$1$', why: 'A product smaller than $1$ could be the answer.' }
          ],
          code: [
            'best = -infinity',
            'for i from 0 to n - 1:',
            '  prod = 1',
            '  for j from i to n - 1:',
            '    prod = prod * nums[j]',
            '    update best with prod'
          ],
          added: [0]
        },
        {
          label: '5. The decision (update best)',
          question: 'This run gives $-12$ and `best` is $6$. What happens?',
          answer: '`best` stays at $6$.',
          choices: [
            { text: '`best` stays $6$', why: '$-12$ is smaller.', right: true },
            { text: '`best` becomes $12$', why: 'The sign matters: this run gives $-12$.' },
            { text: 'Stop extending this run', why: 'The next negative number could make it $24$ or more.' }
          ],
          code: [
            'best = -infinity',
            'for i from 0 to n - 1:',
            '  prod = 1',
            '  for j from i to n - 1:',
            '    prod = prod * nums[j]',
            '    best = max(best, prod)'
          ],
          added: [5]
        },
        {
          label: '6. The edges (zeros & single negative)',
          question: 'The list contains a $0$. What happens to the runs that cross it?',
          answer: 'Their product stays $0$. That $0$ still counts when everything else is negative.',
          choices: [
            { text: 'The program fails', why: 'Multiplying by $0$ is fine.' },
            { text: 'Their product stays $0$', why: 'Anything times $0$ is $0$.', right: true },
            { text: 'They must be skipped', why: 'A product of $0$ can be the best answer.' }
          ],
          code: [
            'best = -infinity',
            'for i from 0 to n - 1:',
            '  prod = 1',
            '  for j from i to n - 1:',
            '    prod = prod * nums[j]',
            '    best = max(best, prod)',
            'return best'
          ],
          added: [6]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        if (n === 0) {
          steps.push({
            items: [],
            say: 'Empty array. Return 0.',
            vars: { n: 0 },
            pseudoLine: 6,
            cppLine: 6,
            active: [],
            compare: [],
            swapping: [],
            sorted: [],
            special: {},
            result: 0
          });
          return steps;
        }

        let best = -Infinity;
        let bestL = 0;
        let bestR = 0;

        steps.push({
          items: snap(),
          say: 'best starts below every possible product. Try every run from a start i to an end j.',
          vars: { n, best: '-inf' },
          pseudoLine: 0,
          cppLine: 8,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        let asked = 0;
        for (let i = 0; i < n; i++) {
          let prod = 1;
          for (let j = i; j < n; j++) {
            prod = prod * arr[j].val;
            if (prod === 0) prod = 0;
            if (asked < 3 && best !== -Infinity) {
              asked++;
              const run = [];
              for (let k = i; k <= j; k++) run.push(k);
              steps.push({
                items: snap(),
                say: `The run from position ${i} to ${j} multiplies to ${prod}. The best so far is ${best}.`,
                ask: {
                  q: `This run gives ${prod} and the best so far is ${best}. What now?`,
                  choices: [
                    { text: `Keep ${best} as the best`, why: prod > best ? `${prod} is higher than ${best}.` : `${prod} does not beat ${best}.`, right: prod <= best },
                    { text: `Make ${prod} the new best`, why: prod > best ? `${prod} is higher than ${best}.` : `${prod} does not beat ${best}.`, right: prod > best },
                    { text: `Stop trying runs that start at position ${i}`, why: 'A later number could still flip or grow this product.' }
                  ]
                },
                vars: { i, j, prod, best },
                pseudoLine: 4,
                cppLine: 12,
                active: run,
                compare: [],
                swapping: [],
                sorted: [],
                special: {},
                pointers: { i, j },
                range: [i, j]
              });
            }
            const improved = prod > best;
            if (improved) {
              best = prod;
              bestL = i;
              bestR = j;
            }
            const sliceIdx = [];
            for (let k = i; k <= j; k++) sliceIdx.push(k);
            steps.push({
              items: snap(),
              say: improved
                ? `The run ${i} to ${j} multiplies to ${prod}. That is a new best.`
                : `The run ${i} to ${j} multiplies to ${prod}. The best stays ${best}.`,
              vars: { i, j, prod, best },
              pseudoLine: improved ? [4, 5] : 4,
              cppLine: improved ? [12, 13] : 12,
              active: sliceIdx,
              compare: [j],
              swapping: [],
              sorted: [],
              special: {},
              pointers: { i, j },
              range: [i, j]
            });
          }
        }

        const foundIdx = [];
        for (let k = bestL; k <= bestR; k++) foundIdx.push(k);
        steps.push({
          items: snap(),
          say: `Every run has been tried. The largest product is ${best}, from position ${bestL} to ${bestR}.`,
          vars: { best },
          pseudoLine: 6,
          cppLine: 16,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          found: foundIdx,
          special: {},
          range: [bestL, bestR],
          result: best
        });

        return steps;
      }
    },
    {
      id: 'max-min',
      name: 'Track max and min',
      wasteful: 'Trying every run multiplies the same numbers over and over.',
      idea: 'Keep `curMax` and `curMin`, the largest and smallest products of a run ending here. A negative number swaps their roles, so swap them before multiplying.',
      hasCallStack: false,
      pseudo: [
        'curMax = nums[0], curMin = nums[0], best = nums[0]',
        'for i from 1 to n - 1:',
        '  x = nums[i]',
        '  if x < 0: swap(curMax, curMin)',
        '  curMax = max(x, curMax * x)',
        '  curMin = min(x, curMin * x)',
        '  best = max(best, curMax)',
        'return best'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'long long maxProduct(const vector<int>& nums) {',
        '    if (nums.empty()) return 0;',
        '    long long curMax = nums[0], curMin = nums[0], best = nums[0];',
        '    for (int i = 1; i < static_cast<int>(nums.size()); ++i) {',
        '        long long x = nums[i];',
        '        if (x < 0) swap(curMax, curMin);',
        '        curMax = max(x, curMax * x);',
        '        curMin = min(x, curMin * x);',
        '        best = max(best, curMax);',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You walk the list once. Why is remembering only the biggest product so far not enough?',
          answer: 'A negative number can turn the smallest product into the biggest, so keep both.',
          choices: [
            { text: 'A negative can turn the smallest into the biggest', why: 'So the smallest must be remembered too.', right: true },
            { text: 'Zeros would be lost', why: 'Zeros are handled without extra memory.' },
            { text: 'The biggest product might overflow', why: 'A second variable would not help with that.' }
          ],
          code: [
            'walk once tracking both max and min product ending here; swap them on negatives'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (single pass)',
          question: 'How many walks over the list are needed?',
          answer: 'One, from position $1$ to the end.',
          choices: [
            { text: 'One', why: 'Each step only needs the two values from the step before.', right: true },
            { text: 'One for the biggest and one for the smallest', why: 'Each step needs both at once.' },
            { text: 'One for each start', why: 'That is the slow plan again.' }
          ],
          code: [
            'for i from 1 to n - 1:',
            '  update curMax and curMin using nums[i]',
            '  update best'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The next number is $x$. What can the best run ending here be?',
          answer: '$x$ alone, or $x$ times one of the two old extremes.',
          choices: [
            { text: 'The old maximum or $x$', why: 'The run must include $x$.' },
            { text: '$x$ alone, or $x$ times an old extreme', why: 'Those are the only candidates.', right: true },
            { text: 'Only the old maximum times $x$', why: 'Starting fresh at $x$ may be better, and a negative $x$ needs the minimum.' }
          ],
          code: [
            'for i from 1 to n - 1:',
            '  x = nums[i]',
            '  curMax = max(x, curMax * x)',
            '  curMin = min(x, curMin * x)',
            '  best = max(best, curMax)'
          ],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do `curMax`, `curMin` and `best` start as?',
          answer: 'All three as the first number, `nums[0]`.',
          choices: [
            { text: 'All equal to `nums[0]`', why: 'The only run so far is that one number.', right: true },
            { text: '$1$, $1$ and $0$', why: 'For `[-5]` the answer would come out as $0$.' },
            { text: '$0$, $0$ and `nums[0]`', why: 'Multiplying from $0$ loses the first number.' }
          ],
          code: [
            'curMax = nums[0], curMin = nums[0], best = nums[0]',
            'for i from 1 to n - 1:',
            '  x = nums[i]',
            '  curMax = max(x, curMax * x)',
            '  curMin = min(x, curMin * x)',
            '  best = max(best, curMax)'
          ],
          added: [0]
        },
        {
          label: '5. The decision (swapping on negative)',
          question: '`curMax` is $6$, `curMin` is $-8$ and the next number is $-2$. What is the new `curMax`?',
          answer: '$16$. Because the number is negative, swap first, then multiply.',
          choices: [
            { text: '$16$', why: 'The smallest product, $-8$, becomes $16$.', right: true },
            { text: '$-2$', why: 'Multiplying $-8$ by $-2$ is far better.' },
            { text: '$-12$', why: 'That is $6 \\times (-2)$, which is now the smallest.' }
          ],
          code: [
            'curMax = nums[0], curMin = nums[0], best = nums[0]',
            'for i from 1 to n - 1:',
            '  x = nums[i]',
            '  if x < 0: swap(curMax, curMin)',
            '  curMax = max(x, curMax * x)',
            '  curMin = min(x, curMin * x)',
            '  best = max(best, curMax)'
          ],
          added: [3]
        },
        {
          label: '6. The edges (zeros & length 1)',
          question: 'A $0$ arrives. What happens to the run?',
          answer: 'Both extremes become $0$. The next number can then start fresh. With one item the loop never runs.',
          choices: [
            { text: 'The walk must stop', why: 'Better runs may come after the zero.' },
            { text: 'Both become $0$, and later runs restart', why: 'Each step also allows $x$ on its own.', right: true },
            { text: 'Both stay as they were', why: 'A run ending at a zero has product $0$.' }
          ],
          code: [
            'curMax = nums[0], curMin = nums[0], best = nums[0]',
            'for i from 1 to n - 1:',
            '  x = nums[i]',
            '  if x < 0: swap(curMax, curMin)',
            '  curMax = max(x, curMax * x)',
            '  curMin = min(x, curMin * x)',
            '  best = max(best, curMax)',
            'return best'
          ],
          added: [7]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        if (n === 0) {
          steps.push({
            items: [],
            say: 'Empty array. Return 0.',
            vars: { n: 0 },
            pseudoLine: 7,
            cppLine: 5,
            active: [],
            compare: [],
            swapping: [],
            sorted: [],
            special: {},
            result: 0
          });
          return steps;
        }

        let curMax = arr[0].val;
        let curMin = arr[0].val;
        let best = arr[0].val;

        steps.push({
          items: snap(),
          say: `The first number is ${curMax}, so curMax, curMin and best all start there.`,
          vars: { i: 0, curMax, curMin, best },
          pseudoLine: 0,
          cppLine: 6,
          active: [0],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          pointers: { i: 0 }
        });

        let asked = 0;
        for (let i = 1; i < n; i++) {
          const x = arr[i].val;
          const neg = x < 0;
          if (asked < 3) {
            asked++;
            steps.push({
              items: snap(),
              say: `The next number is ${x}. Right now curMax = ${curMax} and curMin = ${curMin}.`,
              ask: {
                q: `The next number is ${x}. What should happen before multiplying?`,
                choices: [
                  { text: 'Set both back to 1 and start over', why: 'The old products may still be useful.' },
                  { text: 'Swap curMax and curMin', why: neg ? 'A negative number turns the biggest into the smallest.' : `${x} is not negative, so the order stays.`, right: neg },
                  { text: 'Nothing, multiply straight away', why: neg ? 'A negative number turns the order upside down.' : `${x} is not negative, so the biggest stays biggest.`, right: !neg }
                ]
              },
              vars: { i, x, curMax, curMin, best },
              pseudoLine: 2,
              cppLine: 8,
              active: [i],
              compare: [],
              swapping: [],
              sorted: [],
              special: {},
              pointers: { i }
            });
          }
          if (neg) {
            const t = curMax;
            curMax = curMin;
            curMin = t;
          }
          curMax = Math.max(x, curMax * x);
          curMin = Math.min(x, curMin * x);
          if (curMax === 0) curMax = 0;
          if (curMin === 0) curMin = 0;
          const improved = curMax > best;
          if (improved) best = curMax;

          steps.push({
            items: snap(),
            say: neg
              ? `${x} is negative, so swap first. Now curMax = ${curMax}, curMin = ${curMin}, best = ${best}.`
              : `Take in ${x}: curMax = ${curMax}, curMin = ${curMin}, best = ${best}.`,
            vars: { i, x, curMax, curMin, best },
            pseudoLine: neg ? [3, 4, 5, 6] : [4, 5, 6],
            cppLine: neg ? [9, 10, 11, 12] : [10, 11, 12],
            active: [i],
            compare: [i],
            swapping: [],
            sorted: [],
            special: {},
            pointers: { i }
          });
        }

        steps.push({
          items: snap(),
          say: `Done in one walk. The largest product is ${best}.`,
          vars: { curMax, curMin, best },
          pseudoLine: 7,
          cppLine: 14,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          result: best
        });

        return steps;
      }
    },
    {
      id: 'prefix-suffix',
      name: 'From both ends',
      wasteful: 'Tracking two extremes is already fast, but it needs a swap rule that is easy to get wrong.',
      idea: 'Multiply one running product from the left and one from the right. After either hits $0$, start it again at $1$. Keep the largest value seen.',
      hasCallStack: false,
      pseudo: [
        'pref = 1, suff = 1, best = -infinity',
        'for i from 0 to n - 1:',
        '  if pref == 0: pref = 1',
        '  if suff == 0: suff = 1',
        '  pref = pref * nums[i]',
        '  suff = suff * nums[n - 1 - i]',
        '  best = max(best, pref, suff)',
        'return best'
      ],
      cpp: [
        '#include <vector>',
        '#include <climits>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'long long maxProduct(const vector<int>& nums) {',
        '    if (nums.empty()) return 0;',
        '    int n = static_cast<int>(nums.size());',
        '    long long pref = 1, suff = 1, best = LLONG_MIN;',
        '    for (int i = 0; i < n; ++i) {',
        '        if (pref == 0) pref = 1;',
        '        if (suff == 0) suff = 1;',
        '        pref *= nums[i];',
        '        suff *= nums[n - 1 - i];',
        '        best = max({best, pref, suff});',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Take a stretch with no zeros and an odd number of negatives. Where does its best run sit?',
          answer: 'It drops one end up to a negative, so it touches the other edge.',
          choices: [
            { text: 'It touches the left or the right edge', why: 'Cutting at one negative leaves an even number of them.', right: true },
            { text: 'Always in the exact middle', why: 'Cutting both ends throws away more than needed.' },
            { text: 'Between the first and last negative', why: 'Dropping just one side is enough.' }
          ],
          code: [
            'scan prefix products from left and suffix products from right, resetting at 0'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (single two-end loop)',
          question: 'How can one loop cover runs from both edges?',
          answer: 'At step $i$, feed `nums[i]` into `pref` and `nums[n - 1 - i]` into `suff`.',
          choices: [
            { text: 'Walk from both ends at once', why: 'Each step grows one run from each side.', right: true },
            { text: 'Walk only from the left', why: 'Runs touching the right edge would be missed.' },
            { text: 'Start in the middle and go outwards', why: 'Those runs touch neither edge.' }
          ],
          code: [
            'for i from 0 to n - 1:',
            '  extend pref with nums[i]',
            '  extend suff with nums[n - 1 - i]',
            '  update best'
          ],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: '`pref` is $-6$, `suff` is $3$ and `best` is $3$. The next numbers are $-4$ from the left and $2$ from the right. What is `best` now?',
          answer: '$24$, because `pref` becomes $-6 \\times -4$.',
          choices: [
            { text: '$3$', why: '`pref` has flipped to a positive number.' },
            { text: '$24$', why: '`pref` becomes $24$ and `suff` becomes $6$.', right: true },
            { text: '$6$', why: '`pref` is now $24$, which beats it.' }
          ],
          code: [
            'for i from 0 to n - 1:',
            '  pref = pref * nums[i]',
            '  suff = suff * nums[n - 1 - i]',
            '  best = max(best, pref, suff)'
          ],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do `pref`, `suff` and `best` start at?',
          answer: '`pref` and `suff` at $1$, and `best` below every possible product.',
          choices: [
            { text: '$1$, $1$ and minus infinity', why: 'Multiplying by $1$ changes nothing, and any product beats `best`.', right: true },
            { text: '$0$, $0$ and $0$', why: 'Every product would stay $0$.' },
            { text: '$1$, $1$ and $1$', why: 'A list whose best product is negative would answer $1$.' }
          ],
          code: [
            'pref = 1, suff = 1, best = -infinity',
            'for i from 0 to n - 1:',
            '  pref = pref * nums[i]',
            '  suff = suff * nums[n - 1 - i]',
            '  best = max(best, pref, suff)'
          ],
          added: [0]
        },
        {
          label: '5. The decision (resetting zeros BEFORE multiplying)',
          question: 'A $0$ has just made `pref` equal $0$. When should `pref` go back to $1$?',
          answer: 'At the start of the next step, after `best` has had a look at the $0$.',
          choices: [
            { text: 'At the start of the next step', why: '`best` sees the $0$ first.', right: true },
            { text: 'At once, before updating `best`', why: 'The $0$ might be the answer, as in `[-2, 0, -1]`.' },
            { text: 'Never', why: 'Every later product would stay $0$.' }
          ],
          code: [
            'pref = 1, suff = 1, best = -infinity',
            'for i from 0 to n - 1:',
            '  if pref == 0: pref = 1',
            '  if suff == 0: suff = 1',
            '  pref = pref * nums[i]',
            '  suff = suff * nums[n - 1 - i]',
            '  best = max(best, pref, suff)'
          ],
          added: [2, 3]
        },
        {
          label: '6. The edges (all zeros & single negative)',
          question: 'What does this give for `[-5]`?',
          answer: '$-5$: both `pref` and `suff` become $-5$, and `best` takes it.',
          choices: [
            { text: '$0$', why: 'There is no zero and `best` starts below every number.' },
            { text: '$-5$', why: 'The only run is the number itself.', right: true },
            { text: '$1$', why: '`best` does not start at $1$.' }
          ],
          code: [
            'pref = 1, suff = 1, best = -infinity',
            'for i from 0 to n - 1:',
            '  if pref == 0: pref = 1',
            '  if suff == 0: suff = 1',
            '  pref = pref * nums[i]',
            '  suff = suff * nums[n - 1 - i]',
            '  best = max(best, pref, suff)',
            'return best'
          ],
          added: [7]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        if (n === 0) {
          steps.push({
            items: [],
            say: 'Empty array. Return 0.',
            vars: { n: 0 },
            pseudoLine: 7,
            cppLine: 6,
            active: [],
            compare: [],
            swapping: [],
            sorted: [],
            special: {},
            result: 0
          });
          return steps;
        }

        let pref = 1;
        let suff = 1;
        let best = -Infinity;

        steps.push({
          items: snap(),
          say: 'pref multiplies from the left and suff from the right. Both start at 1, and best starts below everything.',
          vars: { n, pref: 1, suff: 1, best: '-inf' },
          pseudoLine: 0,
          cppLine: 8,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        let asked = 0;
        for (let i = 0; i < n; i++) {
          const j = n - 1 - i;
          const resetP = pref === 0;
          const resetS = suff === 0;
          if (i > 0 && asked < (resetP || resetS ? 3 : 2)) {
            asked++;
            const reset = resetP || resetS;
            steps.push({
              items: snap(),
              say: `pref = ${pref} and suff = ${suff}. Next come ${arr[i].val} from the left and ${arr[j].val} from the right.`,
              ask: {
                q: `pref is ${pref} and suff is ${suff}. What do you do before multiplying?`,
                choices: [
                  { text: 'Restart any product that is 0 at 1', why: reset ? 'A product stuck at 0 can never grow again.' : 'Neither product is 0.', right: reset },
                  { text: 'Nothing, multiply straight away', why: reset ? 'Anything times 0 stays 0.' : 'Neither product is 0, so both can carry on.', right: !reset },
                  { text: 'Restart any negative product at 1', why: 'A negative product can turn positive later.' }
                ]
              },
              vars: { i, pref, suff, best },
              pseudoLine: 1,
              cppLine: 9,
              active: i === j ? [i] : [i, j],
              compare: [],
              swapping: [],
              sorted: [],
              special: {},
              pointers: i === j ? { 'L/R': i } : { L: i, R: j }
            });
          }
          if (resetP) pref = 1;
          if (resetS) suff = 1;
          pref *= arr[i].val;
          suff *= arr[j].val;
          if (pref === 0) pref = 0;
          if (suff === 0) suff = 0;
          const prevBest = best;
          best = Math.max(best, pref, suff);
          if (best === 0) best = 0;

          steps.push({
            items: snap(),
            say: `Multiply in ${arr[i].val} (left) and ${arr[j].val} (right): pref = ${pref}, suff = ${suff}.${best > prevBest ? ` New best: ${best}.` : ` The best stays ${best}.`}`,
            vars: { i, pref, suff, best },
            pseudoLine: resetP || resetS ? [2, 3, 4, 5, 6] : [4, 5, 6],
            cppLine: resetP || resetS ? [10, 11, 12, 13, 14] : [12, 13, 14],
            active: i === j ? [i] : [i, j],
            compare: i === j ? [i] : [i, j],
            swapping: [],
            sorted: [],
            special: {},
            pointers: i === j ? { 'L/R': i } : { L: i, R: j }
          });
        }

        steps.push({
          items: snap(),
          say: `Both directions are finished. The largest product is ${best}.`,
          vars: { pref, suff, best },
          pseudoLine: 7,
          cppLine: 16,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          result: best
        });

        return steps;
      }
    }
  ],
  slips: [
    'Setting a running product back to $1$ before `best` has seen the $0$. Lists such as `[-2, 0, -1]` then miss the answer $0$.',
    'Keeping only the largest product, not the smallest, which forgets a large negative just before another negative arrives.',
    'Working out `curMin` from a `curMax` that was already overwritten. Swap first, or save the old value.'
  ],
  quiz: [
    {
      q: 'What is the answer for `[-2, 0, -1]`?',
      choices: [
        { text: '$-1$', why: '$0$ is larger, and it is a run of its own.' },
        { text: '$0$', why: 'Every other run is zero or less.', right: true },
        { text: '$2$', why: 'The two negatives are not neighbours: a $0$ sits between them.' }
      ]
    },
    {
      q: 'What is the answer for the one-item list `[-5]`?',
      choices: [
        { text: '$-5$', why: 'The run must have at least one number.', right: true },
        { text: '$0$', why: 'There is no $0$ in the list and you cannot take nothing.' },
        { text: '$5$', why: 'One negative number has nothing to flip its sign.' }
      ]
    },
    {
      q: 'What is the answer for `[-2, 3, -4]`?',
      choices: [
        { text: '$24$', why: 'The two negatives cancel each other out.', right: true },
        { text: '$3$', why: 'Taking all three gives much more.' },
        { text: '$12$', why: 'That leaves out the $-2$, and $3 \\times (-4)$ is negative.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: '$n$ is the number of items. Both one-pass methods look at each item a fixed number of times.',
    space: '$O(1)$',
    spaceExplain: 'Only a few running numbers are kept.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/maximum-product-subarray-in-an-array',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/maximum-product-subarray'
  }
};
