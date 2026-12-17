import { L, box, dot, travel, label, bars } from '../../js/art.js';

export default {
  slug: "kadane's-algorithm",
  topic: 'arrays',
  title: "Kadane's Algorithm",
  summary: 'Find the largest sum you can get from a run of neighbouring numbers in a list (at least one number), even when some are negative.',
  defaultNumbers: [-2, 1, -3, 4, -1, 2, 1],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 3);
    if (Math.random() < 0.2) {
      return Array.from({ length: n }, () => -(1 + Math.floor(Math.random() * 9)));
    }
    return Array.from({ length: n }, () => Math.floor(Math.random() * 17) - 8);
  },
  expected(input) {
    if (!input.length) return 0;
    let cur = input[0];
    let best = input[0];
    for (let i = 1; i < input.length; i++) {
      cur = Math.max(input[i], cur + input[i]);
      best = Math.max(best, cur);
    }
    return best;
  },
  art: {
    // Shows: positive and negative tiles where a highlighted contiguous slice gives the peak total
    why:
      bars([24, 18, 30, 56, 20, 44, 34], ['clay', '', 'clay', 'sage', 'sage', 'sage', 'sage'], { x0: 22, baseY: 96, w: 18, gap: 8 }) +
      L('M100 22H196', 'stroke-dasharray="3 3"') +
      dot(100, 22, 'sage', 3.5) +
      dot(196, 22, 'sage', 3.5) +
      label(148, 16, 'best contiguous slice') +
      label(110, 118, 'drop negative prefixes'),
    // Shows: a running sum line dipping below zero, then resetting cleanly to start a higher climb
    story:
      L('M18 76H202', 'stroke-dasharray="3 3"') +
      L('M24 64L56 88L88 94') +
      L('M88 94L96 76', 'stroke-dasharray="2 2"') +
      L('M96 76L130 42L160 52L192 22') +
      dot(88, 94, 'clay', 4) +
      dot(192, 22, 'sage', 4) +
      travel('M96 76L130 42L160 52L192 22', 'sage', '3.0s') +
      label(52, 108, 'sum < 0: reset') +
      label(152, 118, 'start fresh at x'),
    // Shows: an all-negative array with four clay boxes and a question mark for the best subarray sum
    guess:
      box(24, 38, 36, 30, 'clay') +
      box(68, 38, 36, 30, 'clay') +
      box(112, 38, 36, 30, 'clay') +
      box(156, 38, 36, 30, 'clay') +
      label(42, 57, '-5') +
      label(86, 57, '-2') +
      label(130, 57, '-8') +
      label(174, 57, '-3') +
      label(110, 96, 'best non-empty sum = ?') +
      label(110, 116, 'what if best starts at 0?')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <climits>',
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    if (a.empty()) return 0;',
    '    int best = INT_MIN;',
    '    int n = static_cast<int>(a.size());',
    '    for (int i = 0; i < n; ++i) {',
    '      int s = 0;',
    '      for (int j = i; j < n; ++j) {',
    '        s += a[j];',
    '        if (s > best) best = s;',
    '      }',
    '    }',
    '    return best;',
    '  };',
    '  vector<vector<int>> fixed = {',
    '    {-5},',
    '    {-5, -2, -8, -3},',
    '    {1, 2, 3, 4},',
    '    {-2, 1, -3, 4, -1, 2, 1, -5, 4},',
    '    {0, 0, 0},',
    '    {-1, 0, -2},',
    '    {5, -4, 5}',
    '  };',
    '  for (const auto& a : fixed) {',
    '    if (maxSubArray(a) != ref(a)) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    int n = 1 + rand() % 30;',
    '    vector<int> a(n);',
    '    bool allNeg = (t < 30);',
    '    for (int& x : a) x = allNeg ? -(1 + rand() % 20) : (rand() % 41 - 20);',
    '    if (maxSubArray(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'At each number you decide one thing: does what came before help me, or drag me down?',
    uses: [
      {
        title: 'Best stretch over time',
        detail: 'From daily gains and losses, find the run of days with the highest total.'
      },
      {
        title: 'Scoring long sequences',
        detail: 'Give each letter of a DNA sequence a plus or minus score and look for the stretch with the highest total.'
      }
    ]
  },
  story: {
    title: 'A debt is never worth carrying',
    text: 'A running total below zero can only pull down whatever you add to it. So the moment the total behind you is negative, you drop it and begin again at the current number. That one rule turns "try every run" into a single walk.'
  },
  guessFirst: {
    question: 'A game gives you only penalties: `[-5, -2, -8, -3]`. You must play at least one round, and the rounds you play must be next to each other. What is the best total you can end with?',
    choices: [
      [
        '$0$: just play nothing',
        'You must play at least one round.'
      ],
      '$-2$: play only the mildest round',
      [
        '$-18$: play all four rounds',
        'You are free to choose a shorter run.'
      ]
    ],
    correctIndex: 1,
    explanation: 'A run needs at least one number, and `[-2]` alone beats every longer run. Code that starts the best total at $0$ would wrongly answer $0$.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'brute',
      name: 'All subarrays',
      wasteful: null,
      idea: 'Try every starting position $i$. Grow the run one number at a time up to the end, keeping its total, and remember the largest total seen.',
      hasCallStack: false,
      pseudo: [
        'best = -infinity',
        'for i from 0 to n - 1:',
        '  sum = 0',
        '  for j from i to n - 1:',
        '    sum = sum + nums[j]',
        '    best = max(best, sum)',
        'return best'
      ],
      cpp: [
        '#include <vector>',
        '#include <climits>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int maxSubArray(const vector<int>& nums) {',
        '    if (nums.empty()) return 0;',
        '    int n = static_cast<int>(nums.size());',
        '    int best = INT_MIN;',
        '    for (int i = 0; i < n; ++i) {',
        '        int sum = 0;',
        '        for (int j = i; j < n; ++j) {',
        '            sum += nums[j];',
        '            best = max(best, sum);',
        '        }',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Your daily scores go up and down. How can you be sure of finding your best streak?',
          answer: 'Add up every possible run of neighbouring days and keep the biggest total.',
          choices: [
            { text: 'Take the run around the single best day', why: 'A few medium days together can beat it.' },
            { text: 'Total every run and keep the biggest', why: 'Every run gets counted.', right: true },
            { text: 'Add up only the positive days', why: 'Those days may not be next to each other.' }
          ],
          code: [
            'try every contiguous slice from i to j and keep the largest sum'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (nested loops)',
          question: 'A run is fixed by where it starts, $i$, and where it ends, $j$. How do you visit them all?',
          answer: 'One loop for the start $i$, and inside it one loop for the end $j$, from $i$ onwards.',
          choices: [
            { text: 'A loop for $i$, and inside it one for $j$ from $i$', why: 'Each run is visited exactly once.', right: true },
            { text: 'One loop, with $j$ always equal to $i + 1$', why: 'Only runs of two numbers would be checked.' },
            { text: 'A loop for $i$, then a separate one for $j$', why: 'Starts and ends would never be paired up.' }
          ],
          code: [
            'for i from 0 to n - 1:',
            '  for j from i to n - 1:',
            '    compute sum of nums[i..j] and update best'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You know the total from $i$ to $j - 1$. How do you get the total from $i$ to $j$?',
          answer: 'Add `nums[j]` to the total you already have.',
          choices: [
            { text: 'Add `nums[j]` to the old total', why: 'One addition per new run.', right: true },
            { text: 'Add the whole run up again from $i$', why: 'It works, but repeats sums you already did.' },
            { text: 'Add `nums[i]` once more', why: 'The new number is the one at $j$.' }
          ],
          code: [
            'for i from 0 to n - 1:',
            '  sum = 0',
            '  for j from i to n - 1:',
            '    sum = sum + nums[j]',
            '    update best with sum'
          ],
          added: [1, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What should `best` be before any run has been checked?',
          answer: 'Lower than any possible total, written as minus infinity ($-\\infty$).',
          choices: [
            { text: 'The length of the list', why: 'That has nothing to do with the totals.' },
            { text: 'Lower than any total', why: 'The first run checked always replaces it.', right: true },
            { text: '$0$', why: 'A list of only negative numbers would then answer $0$.' }
          ],
          code: [
            'best = -infinity',
            'for i from 0 to n - 1:',
            '  sum = 0',
            '  for j from i to n - 1:',
            '    sum = sum + nums[j]',
            '    update best with sum'
          ],
          added: [0]
        },
        {
          label: '5. The decision (update best)',
          question: 'This run totals $3$ and `best` is $5$. What happens?',
          answer: '`best` stays. It changes only when a run beats it.',
          choices: [
            { text: '`best` stays $5$', why: 'A smaller total is not an improvement.', right: true },
            { text: '`best` becomes $3$', why: 'You would lose a better run you already found.' },
            { text: '`best` becomes $8$', why: 'Totals of different runs are never added.' }
          ],
          code: [
            'best = -infinity',
            'for i from 0 to n - 1:',
            '  sum = 0',
            '  for j from i to n - 1:',
            '    sum = sum + nums[j]',
            '    best = max(best, sum)'
          ],
          added: [5]
        },
        {
          label: '6. The edges (single-element slices & negatives)',
          question: 'The list has a single number, $-4$. Does this plan give the right answer?',
          answer: 'Yes. The run from $0$ to $0$ is checked, so `best` becomes $-4$.',
          choices: [
            { text: 'Yes, it gives $-4$', why: 'The one run there is gets checked.', right: true },
            { text: 'No, it gives $0$', why: '`best` starts below every number, not at $0$.' },
            { text: 'No, the loops never run', why: 'With $j$ starting at $i$, one run is still tried.' }
          ],
          code: [
            'best = -infinity',
            'for i from 0 to n - 1:',
            '  sum = 0',
            '  for j from i to n - 1:',
            '    sum = sum + nums[j]',
            '    best = max(best, sum)',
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
          say: 'best starts below every possible total. Try every run from a start i to an end j.',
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
          let sum = 0;
          for (let j = i; j < n; j++) {
            sum += arr[j].val;
            if (asked < 3 && best !== -Infinity) {
              asked++;
              const run = [];
              for (let k = i; k <= j; k++) run.push(k);
              steps.push({
                items: snap(),
                say: `The run from position ${i} to ${j} adds up to ${sum}. The best so far is ${best}.`,
                ask: {
                  q: `This run totals ${sum} and the best so far is ${best}. What now?`,
                  choices: [
                    { text: `Stop trying runs that start at position ${i}`, why: 'A later big number could still lift this run.' },
                    { text: `Keep ${best} as the best`, why: sum > best ? `${sum} is higher than ${best}.` : `${sum} does not beat ${best}.`, right: sum <= best },
                    { text: `Make ${sum} the new best`, why: sum > best ? `${sum} is higher than ${best}.` : `${sum} does not beat ${best}.`, right: sum > best }
                  ]
                },
                vars: { i, j, sum, best },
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
            const improved = sum > best;
            if (improved) {
              best = sum;
              bestL = i;
              bestR = j;
            }
            const sliceIdx = [];
            for (let k = i; k <= j; k++) sliceIdx.push(k);
            steps.push({
              items: snap(),
              say: improved
                ? `The run ${i} to ${j} totals ${sum}. That is a new best.`
                : `The run ${i} to ${j} totals ${sum}. The best stays ${best}.`,
              vars: { i, j, sum, best },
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
          say: `Every run has been tried. The largest total is ${best}, from position ${bestL} to ${bestR}.`,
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
      id: 'kadane',
      name: 'Drop negative totals',
      wasteful: 'Trying every run keeps extending totals that are already below zero and can never help.',
      idea: 'Walk once, keeping `cur`, the best total of a run that ends at the current number. If the old `cur` is negative, start fresh here; otherwise add this number on.',
      hasCallStack: false,
      pseudo: [
        'cur = nums[0]',
        'best = nums[0]',
        'for i from 1 to n - 1:',
        '  cur = max(nums[i], cur + nums[i])',
        '  best = max(best, cur)',
        'return best'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int maxSubArray(const vector<int>& nums) {',
        '    if (nums.empty()) return 0;',
        '    int cur = nums[0];',
        '    int best = nums[0];',
        '    for (int i = 1; i < static_cast<int>(nums.size()); ++i) {',
        '        cur = max(nums[i], cur + nums[i]);',
        '        best = max(best, cur);',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You walk past one number at a time. When is it better to begin a new run here than to carry on the old one?',
          answer: 'When the old total is below zero. It would only pull the new number down.',
          choices: [
            { text: 'When the old total is below zero', why: 'A negative total makes any number smaller.', right: true },
            { text: 'When the new number is negative', why: 'A good total can survive one bad number.' },
            { text: 'When the new number is the biggest yet', why: 'A positive old total still adds to it.' }
          ],
          code: [
            'walk left to right; either extend the current slice or restart fresh at x'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (single loop)',
          question: 'How many times do you need to walk the list?',
          answer: 'Once. Each number is handled a single time.',
          choices: [
            { text: 'Once', why: 'Each step only needs the total from the step before.', right: true },
            { text: 'Twice, once forwards and once backwards', why: 'One direction already sees every possible end.' },
            { text: 'Once for every starting position', why: 'That is the slow plan again.' }
          ],
          code: [
            'for i from 1 to n - 1:',
            '  decide whether to extend or restart at nums[i]',
            '  update best'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The old total is `cur` and the next number is `x`. What can the best run ending at `x` be?',
          answer: 'Either `x` alone, or `cur + x`. Take the bigger one.',
          choices: [
            { text: '`best + x`', why: '`best` may belong to a run far back, which does not touch `x`.' },
            { text: 'The bigger of `x` and `cur + x`', why: 'Those are the only two runs that can end here.', right: true },
            { text: '`cur` or `x`', why: 'A run ending at `x` must include `x`.' }
          ],
          code: [
            'for i from 1 to n - 1:',
            '  cur = max(nums[i], cur + nums[i])',
            '  update best with cur'
          ],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What should `cur` and `best` be before the walk starts at position $1$?',
          answer: 'Both equal the first number, `nums[0]`.',
          choices: [
            { text: 'Both equal `nums[0]`', why: 'The only run so far is that one number.', right: true },
            { text: 'Both $0$', why: 'An all-negative list would answer $0$.' },
            { text: '`cur` is $0$ and `best` is the largest number', why: 'Finding the largest number first is extra work and not needed.' }
          ],
          code: [
            'cur = nums[0]',
            'best = nums[0]',
            'for i from 1 to n - 1:',
            '  cur = max(nums[i], cur + nums[i])',
            '  update best with cur'
          ],
          added: [0, 1]
        },
        {
          label: '5. The decision (record best)',
          question: '`cur` was $7$ and is now $2$. Why is `best` still needed?',
          answer: '`cur` is only about runs ending here. `best` remembers the highest total seen anywhere.',
          choices: [
            { text: '`cur` can fall, and the peak must be kept', why: 'Without `best` the $7$ would be forgotten.', right: true },
            { text: 'To store the position', why: '`best` holds a total, not a position.' },
            { text: 'It is not, `cur` is the answer', why: 'The best run may have ended earlier.' }
          ],
          code: [
            'cur = nums[0]',
            'best = nums[0]',
            'for i from 1 to n - 1:',
            '  cur = max(nums[i], cur + nums[i])',
            '  best = max(best, cur)'
          ],
          added: [4]
        },
        {
          label: '6. The edges (all negative & length 1)',
          question: 'Every number is negative. What does the walk return?',
          answer: 'The mildest number. With one number only, the loop does not run and `nums[0]` is returned.',
          choices: [
            { text: 'The sum of all of them', why: 'Each negative `cur` is dropped, so totals do not pile up.' },
            { text: 'The number closest to zero', why: 'Each step restarts, and `best` keeps the highest.', right: true },
            { text: '$0$', why: 'None of the steps ever produces $0$.' }
          ],
          code: [
            'cur = nums[0]',
            'best = nums[0]',
            'for i from 1 to n - 1:',
            '  cur = max(nums[i], cur + nums[i])',
            '  best = max(best, cur)',
            'return best'
          ],
          added: [5]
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
            pseudoLine: 5,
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

        let cur = arr[0].val;
        let best = arr[0].val;
        let curL = 0;
        let bestL = 0;
        let bestR = 0;

        steps.push({
          items: snap(),
          say: `The first number is ${cur}, so cur and best both start at ${cur}.`,
          vars: { i: 0, cur, best },
          pseudoLine: [0, 1],
          cppLine: [6, 7],
          active: [0],
          compare: [],
          swapping: [],
          sorted: [],
          special: { 0: 'cur' },
          pointers: { i: 0 },
          range: [0, 0]
        });

        let asked = 0;
        for (let i = 1; i < n; i++) {
          const x = arr[i].val;
          if (asked < 3 && cur !== 0) {
            asked++;
            const run = [];
            for (let k = curL; k < i; k++) run.push(k);
            steps.push({
              items: snap(),
              say: `The best run ending just before position ${i} totals ${cur}. The next number is ${x}.`,
              ask: {
                q: `cur is ${cur} and the next number is ${x}. What should the run do?`,
                choices: [
                  { text: `Start fresh from ${x}`, why: cur < 0 ? `${cur} would only drag ${x} down.` : `The old total ${cur} helps, so keep it.`, right: cur < 0 },
                  { text: `Carry on, adding ${x} to ${cur}`, why: cur < 0 ? `${x} alone is higher than ${cur + x}.` : `${cur + x} is higher than ${x} alone.`, right: cur > 0 },
                  { text: `Leave ${x} out and keep ${cur}`, why: 'A run has no gaps, so you cannot jump over a number and carry on.' }
                ]
              },
              vars: { i, cur, best },
              pseudoLine: 2,
              cppLine: 8,
              active: run,
              compare: [],
              swapping: [],
              sorted: [],
              special: {},
              pointers: { i },
              range: [curL, i - 1]
            });
          }
          const restarted = x > cur + x;
          if (restarted) {
            cur = x;
            curL = i;
          } else {
            cur = cur + x;
          }
          const improved = cur > best;
          if (improved) {
            best = cur;
            bestL = curL;
            bestR = i;
          }
          const sliceIdx = [];
          for (let k = curL; k <= i; k++) sliceIdx.push(k);
          steps.push({
            items: snap(),
            say: restarted
              ? `Position ${i}: the old total was negative, so start fresh at ${x}. ${improved ? `New best: ${best}.` : `The best stays ${best}.`}`
              : `Position ${i}: add ${x} on, so cur = ${cur}. ${improved ? `New best: ${best}.` : `The best stays ${best}.`}`,
            vars: { i, cur, best },
            pseudoLine: improved ? [3, 4] : 3,
            cppLine: improved ? [9, 10] : 9,
            active: sliceIdx,
            compare: [i],
            swapping: [],
            sorted: [],
            special: { [curL]: 'start' },
            pointers: { i },
            range: [curL, i]
          });
        }

        const foundIdx = [];
        for (let k = bestL; k <= bestR; k++) foundIdx.push(k);
        steps.push({
          items: snap(),
          say: `Done in one walk. The largest total is ${best}, from position ${bestL} to ${bestR}.`,
          vars: { cur, best },
          pseudoLine: 5,
          cppLine: 12,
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
    }
  ],
  slips: [
    'Starting `best` at $0$ instead of the first number, so a list of only negative numbers answers $0$.',
    'Setting the running total back to $0$ when it goes negative, before `best` has seen it. An all-negative list then loses its answer.',
    'Picking numbers that are not neighbours. The run has no gaps.'
  ],
  quiz: [
    {
      q: 'The list is `[-7, -3, -9]`. What should the answer be?',
      choices: [
        { text: '$-19$', why: 'You do not have to take the whole list.' },
        { text: '$-3$', why: 'The single mildest number is the best run.', right: true },
        { text: '$0$', why: 'That would mean picking no numbers at all.' }
      ]
    },
    {
      q: 'The list is `[5, -4, 5]`. What is the best run worth?',
      choices: [
        { text: '$6$, by taking all three', why: 'Paying $-4$ is worth it to join two fives.', right: true },
        { text: '$5$, by taking one five', why: 'Crossing the $-4$ gains one more.' },
        { text: '$10$, by taking both fives', why: 'The fives are not neighbours.' }
      ]
    },
    {
      q: 'The list is `[4, -9, 6]`. You have just reached $6$, and the best run ending before it totals $-5$. What do you do?',
      choices: [
        { text: 'Start fresh at $6$', why: '$6$ alone beats $-5 + 6$.', right: true },
        { text: 'Add on, giving $1$', why: 'The old total only drags the $6$ down.' },
        { text: 'Skip the $6$ and keep $4$', why: 'The $6$ makes a better run than the $4$.' }
      ]
    }
  ],
  history: 'In 1977 Ulf Grenander asked a two-dimensional version of this question while studying patterns in digital pictures. The one-pass method for a single list is due to Jay Kadane of Carnegie Mellon University, and Jon Bentley told the story in his book Programming Pearls.',
  cost: {
    time: '$O(n)$',
    timeExplain: '$n$ is how many numbers there are. Each one is visited once, with two quick comparisons.',
    space: '$O(1)$',
    spaceExplain: 'You only keep `cur`, `best` and the position.'
  },
  links: {
    practice: "https://takeuforward.org/practice/dsa/kadane's-algorithm",
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/kadanes-algorithm'
  }
};
