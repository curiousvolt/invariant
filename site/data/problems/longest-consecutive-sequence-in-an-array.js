export default {
  slug: 'longest-consecutive-sequence-in-an-array',
  topic: 'hashing',
  title: 'Longest Consecutive Sequence in an Array',
  summary: 'Find how many numbers are in the longest run of the form $x, x + 1, x + 2, \\dots$ that you can build from an unsorted list. The numbers can sit anywhere in the list.',
  defaultInput: [10, 4, 20, 1, 3, 2],
  extraInputs: [[], [7], [5, 5, 5]],
  makeInput() {
    const n = 6 + Math.floor(Math.random() * 2);
    const base = 1 + Math.floor(Math.random() * 12);
    const nums = Array.from({ length: n }, () => (Math.random() < 0.6 ? base + Math.floor(Math.random() * 6) : 1 + Math.floor(Math.random() * 30)));
    return nums;
  },
  expected(nums) {
    const has = new Set(nums);
    let best = 0;
    for (const x of has) {
      let y = x;
      while (has.has(y)) y++;
      best = Math.max(best, y - x);
    }
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    set<int> s(a.begin(), a.end());',
    '    int best = 0;',
    '    for (int x : s) { int y = x; while (s.count(y)) ++y; best = max(best, y - x); }',
    '    return best;',
    '  };',
    '  vector<vector<int>> fixed = {{}, {5}, {5, 5, 5}, {1, 2, 0, 1}, {100, 4, 200, 1, 3, 2}, {-2, -1, 0, 1}, {9, 7, 5}};',
    '  for (auto& a : fixed) if (longestRun(a) != ref(a)) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a(rand() % 30);',
    '    for (int& x : a) x = rand() % 40 - 15;',
    '    if (longestRun(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A question that sounds like sorting can be answered without sorting, by asking "is this number here?" at the right moments.',
    uses: [
      { title: 'Longest streak', detail: 'From a jumble of day numbers on which you exercised, find the longest unbroken stretch of days.' },
      { title: 'Finding gaps', detail: 'The place where a run stops is the first missing number, such as a ticket that never arrived.' }
    ]
  },
  story: {
    title: 'Only the first carriage counts the train',
    text: 'Think of each run as a train. If every carriage counted all the carriages behind it, a long train would be counted again and again. So let only the front carriage count. A number is at the front exactly when the number one below it is missing.'
  },
  guessFirst: {
    question: 'The code has a `while` loop inside a `for` loop. For a list of $100{,}000$ numbers that form one single run, about how many steps does the inner loop take in total?',
    choices: [
      'About $10$ billion, since the loops are nested',
      'About $100{,}000$, since only one number starts the run',
      'About $17$, since the run is found by halving'
    ],
    correctIndex: 1,
    explanation: 'Only the smallest number has nothing just below it, so the inner loop runs for that one number. It then walks the whole run once.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'sort-first',
      name: 'Sort, then walk',
      wasteful: null,
      idea: 'Sort the list. Numbers of one run then stand next to each other, so one walk can measure every run.',
      hasCallStack: false,
      pseudo: [
        'sort nums',
        'best = 0',
        'run = 0',
        'for i from 0 to n - 1:',
        '  if i > 0 and nums[i] == nums[i - 1]:',
        '    continue',
        '  if i > 0 and nums[i] == nums[i - 1] + 1:',
        '    run = run + 1',
        '  else:',
        '    run = 1',
        '  best = max(best, run)',
        'return best'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int longestRun(vector<int> nums) {',
        '    sort(nums.begin(), nums.end());',
        '    int n = static_cast<int>(nums.size());',
        '    int best = 0;',
        '    int run = 0;',
        '    for (int i = 0; i < n; ++i) {',
        '        if (i > 0 && nums[i] == nums[i - 1]) {',
        '            continue;',
        '        }',
        '        if (i > 0 && nums[i] == nums[i - 1] + 1) {',
        '            run++;',
        '        } else {',
        '            run = 1;',
        '        }',
        '        best = max(best, run);',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You have loose pages with page numbers on them. How would you see the longest unbroken stretch of pages?',
          answer: 'Put them in order. Then unbroken stretches lie side by side.',
          choices: [
            { text: 'Put the pages in order first', why: 'Pages that follow each other end up next to each other.', right: true },
            { text: 'Keep them as they are and compare neighbours', why: 'Page 4 and page 5 may be far apart in the pile.' },
            { text: 'Take the highest page number', why: 'Pages in between may be missing.' }
          ],
          code: ['sort the numbers, then measure each unbroken stretch'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'The list is sorted. What do you do at every position?',
          answer: 'Compare the number with the one just before it.',
          choices: [
            { text: 'Compare it with the number before it', why: 'In sorted order, only the neighbour can be one smaller.', right: true },
            { text: 'Compare it with every other number', why: 'Sorting has already made that unnecessary.' },
            { text: 'Compare it with its position', why: 'A run can start at any value, so positions do not help.' }
          ],
          code: ['sort nums', 'for i from 0 to n - 1:', '  compare nums[i] with nums[i - 1]'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The run so far is $3, 4, 5$ and the next number is $6$. What happens?',
          answer: '$6$ is one more than $5$, so the run grows from $3$ to $4$.',
          choices: [
            { text: 'The run grows by $1$', why: '$6$ continues the stretch.', right: true },
            { text: 'The run becomes $6$', why: 'You count how many numbers there are, not their value.' },
            { text: 'A new run starts', why: 'There is no gap between $5$ and $6$.' }
          ],
          code: ['sort nums', 'for i from 0 to n - 1:', '  if nums[i] == nums[i - 1] + 1:', '    run = run + 1'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'A long run ends, and a shorter one follows. What stops you from losing the long one?',
          answer: 'A second variable, `best`, that keeps the longest run seen.',
          choices: [
            { text: 'Keep the current run and the best run apart', why: 'The current run restarts, and the best one never goes down.', right: true },
            { text: 'Keep only the current run', why: 'At the end it holds the last run, which may be short.' },
            { text: 'Keep a list of all the runs', why: 'It works, but one number is enough.' }
          ],
          code: ['sort nums', 'best = 0', 'run = 0', 'for i from 0 to n - 1:', '  if nums[i] == nums[i - 1] + 1:', '    run = run + 1', '  best = max(best, run)'],
          added: [1, 2, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'After $4, 5$ comes another $5$. What should happen to the run?',
          answer: 'Nothing. A repeated number neither grows the run nor breaks it.',
          choices: [
            { text: 'Skip it and keep the run', why: 'The run $4, 5$ is still there, and $6$ could still follow.', right: true },
            { text: 'Start a new run at $5$', why: 'Then $4, 5, 5, 6$ would count as $2$ and not $3$.' },
            { text: 'Grow the run to $3$', why: 'The same number cannot be used twice in $x, x + 1, x + 2$.' }
          ],
          code: ['sort nums', 'best = 0', 'run = 0', 'for i from 0 to n - 1:', '  if nums[i] == nums[i - 1]:', '    continue', '  if nums[i] == nums[i - 1] + 1:', '    run = run + 1', '  else:', '    run = 1', '  best = max(best, run)'],
          added: [4, 5, 8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'At $i = 0$ there is no number before it. How do you keep the code from reading `nums[-1]`?',
          answer: 'Check `i > 0` first in both conditions. The first number then falls into the `else` and starts a run of $1$.',
          choices: [
            { text: 'Check $i > 0$ before looking back', why: 'The second half of an `and` is skipped when the first half is false.', right: true },
            { text: 'Start the loop at $i = 1$ and change nothing else', why: 'A list with one number would then give $0$.' },
            { text: 'Nothing is needed', why: 'Reading before the start of a vector is an error in C++.' }
          ],
          code: ['sort nums', 'best = 0', 'run = 0', 'for i from 0 to n - 1:', '  if i > 0 and nums[i] == nums[i - 1]:', '    continue', '  if i > 0 and nums[i] == nums[i - 1] + 1:', '    run = run + 1', '  else:', '    run = 1', '  best = max(best, run)', 'return best'],
          added: [4, 6, 11]
        }
      ],
      generateSteps(input) {
        const arr = input.map((val, id) => ({ id, val }));
        const steps = [];
        const push = (o) => steps.push({ items: arr.map((it) => ({ ...it })), ...o });
        const n = arr.length;
        push({ say: 'The numbers are in no order, so a run can be spread all over the list.', vars: { n }, pseudoLine: -1, cppLine: 4 });
        arr.sort((a, b) => a.val - b.val);
        push({ say: 'Sort the list. Now a run stands side by side.', vars: { n }, pseudoLine: 0, cppLine: 5 });
        let best = 0;
        let run = 0;
        let asks = 0;
        for (let i = 0; i < n; i++) {
          const x = arr[i].val;
          const prev = i > 0 ? arr[i - 1].val : null;
          const same = i > 0 && x === prev;
          const next = i > 0 && x === prev + 1;
          if (i > 0 && asks < 3) {
            asks++;
            push({
              say: `The number before was ${prev} and this one is ${x}. The run so far is ${run}.`,
              ask: {
                q: `${prev} is followed by ${x}, and the run so far is ${run}. What happens to the run?`,
                choices: [
                  { text: 'It grows by 1', why: next ? `${x} is exactly one more than ${prev}.` : same ? `${x} is a repeat, so it adds nothing.` : `There is a gap between ${prev} and ${x}.`, right: next },
                  { text: 'It stays as it is', why: same ? 'A repeated number changes nothing.' : next ? `${x} continues the run.` : 'A gap ends the run, so it cannot stay.', right: same },
                  { text: 'A new run starts', why: !same && !next ? `${prev + 1} is missing, so the run is broken.` : 'There is no gap here.', right: !same && !next }
                ]
              },
              vars: { run, best }, pseudoLine: [4, 6], cppLine: [10, 13], active: [i], pointers: { i }
            });
          }
          if (same) {
            push({ say: `${x} is a repeat. Skip it.`, vars: { run, best }, pseudoLine: 5, cppLine: 11, active: [i], compare: [i - 1, i], pointers: { i } });
            continue;
          }
          run = next ? run + 1 : 1;
          best = Math.max(best, run);
          push({
            say: next ? `${x} follows ${prev}. The run is now ${run} long and the best is ${best}.` : i === 0 ? `Start the first run at ${x}. Its length is 1.` : `There is a gap before ${x}. Start a new run of length 1. The best stays ${best}.`,
            vars: { run, best }, pseudoLine: [next ? 7 : 9, 10], cppLine: [next ? 14 : 16, 18], active: [i], compare: i > 0 ? [i - 1, i] : [], pointers: { i }
          });
        }
        push({ say: `The longest run has ${best} number${best === 1 ? '' : 's'}.`, vars: { best }, pseudoLine: 11, cppLine: 20, result: best });
        return steps;
      }
    },
    {
      id: 'hash-set',
      name: 'Hash set, count from the start only',
      wasteful: 'Sorting puts every number in order, though all we ever ask is whether one particular number is there.',
      idea: 'Put all numbers into a hash set. A number starts a run only if the number one below it is missing. From each start, step up while the next number is in the set.',
      breakIt: false,
      hasCallStack: false,
      pseudo: [
        'have = empty set',
        'for each x in nums:',
        '  add x to have',
        'best = 0',
        'for each x in have:',
        '  if (x - 1) is not in have:',
        '    y = x',
        '    while (y + 1) is in have:',
        '      y = y + 1',
        '    best = max(best, y - x + 1)',
        'return best'
      ],
      cpp: [
        '#include <vector>',
        '#include <unordered_set>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int longestRun(const vector<int>& nums) {',
        '    unordered_set<int> have;',
        '    for (int x : nums) {',
        '        have.insert(x);',
        '    }',
        '    int best = 0;',
        '    for (int x : have) {',
        '        if (!have.count(x - 1)) {',
        '            int y = x;',
        '            while (have.count(y + 1)) {',
        '                y++;',
        '            }',
        '            best = max(best, y - x + 1);',
        '        }',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You can ask a helper "is number $x$ in the list?" and get an instant answer. How do you measure the run that starts at $4$?',
          answer: 'Ask for $5$, then $6$, then $7$, until the helper says it is not there.',
          choices: [
            { text: 'Ask for the next number until one is missing', why: 'Each found number makes the run one longer.', right: true },
            { text: 'Ask for $4$ again and again', why: 'You already know that it is there.' },
            { text: 'Ask for the largest number', why: 'It may belong to a different run.' }
          ],
          code: ['put the numbers in a set; from each start of a run, step up while the next number is there'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Two loops are needed before you can answer. What does each one do?',
          answer: 'The first puts every number into the set. The second looks at each number as a possible start.',
          choices: [
            { text: 'Fill the set, then look at each number', why: 'You can only trust "it is missing" once every number is in.', right: true },
            { text: 'Look at each number while filling the set', why: 'A neighbour that has not been added yet would look missing.' },
            { text: 'Fill the set, then sort it', why: 'Sorting is the work we want to avoid.' }
          ],
          code: ['for each x in nums:', '  add x to have', 'for each x in have:', '  measure the run from x'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You step up from $1$ and find $2$, $3$ and $4$, but not $5$. How long is the run?',
          answer: 'From $x = 1$ to $y = 4$ there are $y - x + 1 = 4$ numbers.',
          choices: [
            { text: '$4$', why: 'Both ends count: $1, 2, 3, 4$.', right: true },
            { text: '$3$', why: '$4 - 1$ forgets to count one of the ends.' },
            { text: '$5$', why: '$5$ is not in the set, so it does not count.' }
          ],
          code: ['for each x in nums:', '  add x to have', 'for each x in have:', '  y = x', '  while (y + 1) is in have:', '    y = y + 1', '  length is y - x + 1'],
          added: [3, 4, 5, 6]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you need to keep while measuring one run?',
          answer: 'Where it started ($x$), where you are now ($y$), and the best length so far.',
          choices: [
            { text: 'The start, the current end and the best length', why: 'The length comes from the two ends.', right: true },
            { text: 'Every number of the run', why: 'The two ends already tell you how many there are.' },
            { text: 'The position of each number in the list', why: 'Positions play no part in this question.' }
          ],
          code: ['have = empty set', 'for each x in nums:', '  add x to have', 'best = 0', 'for each x in have:', '  y = x', '  while (y + 1) is in have:', '    y = y + 1', '  best = max(best, y - x + 1)'],
          added: [0, 3, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'The set holds $1, 2, 3, 4$. You are looking at $3$. Should you measure a run from here?',
          answer: 'It is not worth it. $2$ is there, so the run that starts lower will be longer.',
          choices: [
            { text: 'Skip it, because $2$ is in the set', why: 'A run that can be extended downwards does not start here.', right: true },
            { text: 'Measure it, because $4$ is in the set', why: 'You would count $3, 4$, although the run from $1$ already covers them.' },
            { text: 'Measure it, to be safe', why: 'It gives the right answer, but a long run would be walked again from every member.' }
          ],
          code: ['have = empty set', 'for each x in nums:', '  add x to have', 'best = 0', 'for each x in have:', '  if (x - 1) is not in have:', '    y = x', '    while (y + 1) is in have:', '      y = y + 1', '    best = max(best, y - x + 1)'],
          added: [5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list is $[5, 5, 5]$. What happens?',
          answer: 'The set holds a single $5$. It is a start, and $6$ is missing, so the answer is $1$. An empty list gives $0$.',
          choices: [
            { text: 'The set keeps one $5$, so the answer is $1$', why: 'Repeats disappear by themselves in a set.', right: true },
            { text: 'The answer is $3$', why: 'A run needs different numbers, each one more than the last.' },
            { text: 'The loop never ends', why: '$6$ is not in the set, so the inner loop stops at once.' }
          ],
          code: ['have = empty set', 'for each x in nums:', '  add x to have', 'best = 0', 'for each x in have:', '  if (x - 1) is not in have:', '    y = x', '    while (y + 1) is in have:', '      y = y + 1', '    best = max(best, y - x + 1)', 'return best'],
          added: [10]
        }
      ],
      generateSteps(input) {
        const arr = input.map((val, id) => ({ id, val }));
        const have = [];
        const steps = [];
        const push = ({ hot = [], ...o }) => steps.push({
          items: arr.map((it) => ({ ...it })),
          trays: [{ label: 'have (a set)', items: have.map((v) => ({ id: `s${v}`, val: v })), active: hot.map((v) => have.indexOf(v)).filter((k) => k >= 0) }],
          ...o
        });
        const at = (v) => arr.findIndex((it) => it.val === v);
        push({ say: 'Start with an empty set.', vars: { n: arr.length }, pseudoLine: 0, cppLine: 6 });
        for (const { val } of arr) if (!have.includes(val)) have.push(val);
        push({ say: 'Put every number into the set. Repeats are kept once.', vars: { size: have.length }, pseudoLine: [1, 2], cppLine: [7, 8] });
        let best = 0;
        let asks = 0;
        const checked = [];
        for (const x of have) {
          const i = at(x);
          const start = !have.includes(x - 1);
          if (asks < 3 && have.length > 1) {
            asks++;
            push({
              say: `Look at ${x}. Should a run be measured from here?`,
              ask: {
                q: `You are at ${x}. Look at the set. What do you do?`,
                choices: [
                  { text: `Measure from ${x}`, why: start ? `${x - 1} is missing, so a run starts here.` : `${x - 1} is in the set, so the run starts lower down.`, right: start },
                  { text: `Skip ${x}`, why: start ? `${x - 1} is missing, so nobody else will measure this run.` : `${x - 1} is in the set. The run will be measured from its lowest number.`, right: !start },
                  { text: 'Stop looking', why: 'There are other numbers that may start a longer run.' }
                ]
              },
              vars: { x, best }, pseudoLine: 4, cppLine: 11, active: [i], sorted: [...checked], pointers: { x: i }
            });
          }
          if (!start) {
            push({ hot: [x - 1], say: `${x - 1} is in the set, so ${x} is not a start. Skip it.`, vars: { x, best }, pseudoLine: 5, cppLine: 12, active: [i], compare: [i], sorted: [...checked], pointers: { x: i } });
          } else {
            let y = x;
            push({ hot: [x], say: `${x - 1} is not in the set, so a run starts at ${x}.`, vars: { x, y, best }, pseudoLine: [5, 6], cppLine: [12, 13], active: [i], compare: [i], sorted: [...checked], pointers: { x: i } });
            while (have.includes(y + 1)) {
              y++;
              push({ hot: [y], say: `${y} is in the set. The run now reaches ${y}.`, vars: { x, y, best }, pseudoLine: [7, 8], cppLine: [14, 15], active: [at(y)], compare: [at(y)], sorted: [...checked], pointers: { x: i } });
            }
            const len = y - x + 1;
            best = Math.max(best, len);
            push({ say: `${y + 1} is missing, so the run from ${x} has ${len} number${len === 1 ? '' : 's'}. The best is ${best}.`, vars: { x, y, best }, pseudoLine: 9, cppLine: 17, active: [i], sorted: [...checked], pointers: { x: i } });
          }
          checked.push(i);
        }
        push({ say: `The longest run has ${best} number${best === 1 ? '' : 's'}.`, vars: { best }, pseudoLine: 10, cppLine: 20, sorted: [...checked], result: best });
        return steps;
      }
    }
  ],
  slips: [
    'Measuring a run from every number. It gives the right answer, but takes $O(n^2)$ steps on one long run.',
    'Breaking the run at a repeated number after sorting, as in $4, 5, 5, 6$.',
    'Writing the length as $y - x$ and losing one number.'
  ],
  quiz: [
    {
      q: 'The list is [9, 1, 8, 2, 7]. How long is the longest run?',
      choices: [
        { text: '$3$', why: 'The run is $7, 8, 9$.', right: true },
        { text: '$2$', why: '$1, 2$ is a run, but not the longest.' },
        { text: '$5$', why: '$3$ to $6$ are missing, so there are two separate runs.' }
      ]
    },
    {
      q: 'For the set {3, 4, 5, 10, 11}, from how many numbers does the hash set version step upwards?',
      choices: [
        { text: '$2$', why: 'Only $3$ and $10$ have nothing just below them.', right: true },
        { text: '$5$', why: '$4$, $5$ and $11$ are skipped, because the number below is there.' },
        { text: '$1$', why: 'There are two runs, and each has its own start.' }
      ]
    },
    {
      q: 'You are walking over the original list and it is [1, 1, 1, 2, 3, 4]. Why is it better to walk over the set?',
      choices: [
        { text: 'Each repeated start would measure the same run again', why: 'With three 1s, the run $1$ to $4$ would be walked three times.', right: true },
        { text: 'The list would give a wrong length', why: 'The length is right each time. It is only repeated work.' },
        { text: 'A set is always in sorted order', why: 'An `unordered_set` has no order, and none is needed.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$ average',
    timeExplain: 'Each number goes into the set once and is stepped on at most once inside a run, because only starts are measured. Sorting first takes $O(n \\log n)$.',
    space: '$O(n)$',
    spaceExplain: 'The set may hold every number of the list.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/longest-consecutive-sequence-in-an-array',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/hashing/longest-consecutive-sequence-in-an-array'
  }
};
