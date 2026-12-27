export default {
  slug: 'split-array---largest-sum',
  topic: 'binary-search',
  title: 'Split array - largest sum',
  summary: 'Cut a list into $k$ unbroken parts, each with at least one number, so that the largest sum of a part is as small as possible. Return that sum.',
  defaultInput: { nums: [7, 2, 5, 10, 8], k: 2 },
  extraInputs: [{ nums: [5], k: 1 }, { nums: [1, 2, 3], k: 3 }, { nums: [4, 4, 4], k: 1 }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 3);
    return { nums: Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 10)), k: 2 + Math.floor(Math.random() * 2) };
  },
  expected({ nums, k }) {
    const n = nums.length;
    const best = (from, parts) => {
      if (parts === 1) return nums.slice(from).reduce((a, b) => a + b, 0);
      let out = Infinity;
      for (let cut = from + 1; cut <= n - parts + 1; cut++) {
        out = Math.min(out, Math.max(nums.slice(from, cut).reduce((a, b) => a + b, 0), best(cut, parts - 1)));
      }
      return out;
    };
    return n < k ? -1 : best(0, k);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <climits>',
    'int best(const vector<int>& a, int from, int parts) {',
    '  int n = a.size(), s = 0, out = INT_MAX;',
    '  if (parts == 1) { for (int i = from; i < n; ++i) s += a[i]; return s; }',
    '  for (int cut = from + 1; cut <= n - parts + 1; ++cut) { s += a[cut - 1]; out = min(out, max(s, best(a, cut, parts - 1))); }',
    '  return out;',
    '}',
    'int main() {',
    '  vector<pair<vector<int>, int>> fixed = {{{7, 2, 5, 10, 8}, 2}, {{1, 2, 3, 4, 5}, 2}, {{1, 4, 4}, 3}, {{9}, 1}, {{0, 0, 0}, 2}, {{3, 3, 3, 3}, 4}, {{10, 5, 13, 4, 8, 4, 5, 11, 14, 9, 16, 10, 20, 8}, 5}};',
    '  for (auto& f : fixed) if (smallestLargestSum(f.first, f.second) != best(f.first, 0, f.second)) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a(1 + rand() % 11);',
    '    for (int& x : a) x = rand() % 25;',
    '    int k = 1 + rand() % min(5, (int)a.size());',
    '    if (smallestLargestSum(a, k) != best(a, 0, k)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: '"Make the largest as small as possible" sounds like a knot. Fix a limit first, and it comes undone.',
    uses: [
      { title: 'Sharing a wall', detail: 'Three painters each paint an unbroken stretch of a fence. The work is done when the slowest one is done, so you want the largest share to be small.' },
      { title: 'Reading a book together', detail: 'Give each of four friends some chapters in a row, so that nobody gets far more pages than needed.' }
    ]
  },
  story: {
    title: 'One task with many names',
    text: 'Splitting a list, giving books to students, sharing a fence among painters and loading ships day by day are the same task. Each time a row is cut into parts, and the heaviest part should be light. If you know a limit, one walk tells you how many parts it needs. That is all the search has to know.'
  },
  guessFirst: {
    question: 'With a limit of $18$ per part, the list $[7, 2, 5, 10, 8]$ can be cut into $2$ parts. How many parts does a limit of $17$ need?',
    choices: ['Also $2$', '$3$', '$4$'],
    correctIndex: 1,
    explanation: 'The first part takes $7 + 2 + 5 = 14$, and $10$ no longer fits. Then $10 + 8 = 18$ is above $17$, so $8$ needs a part of its own.'
  },
  onlyOneNote: 'Trying all ways to cut is right, but their number explodes. Searching for the limit is the one method to learn here. It is the check from "Capacity to Ship Packages" with other words.',
  approaches: [
    {
      id: 'search-the-limit',
      name: 'Binary search on the limit',
      wasteful: null,
      idea: 'Guess a limit for the sum of a part and count how few parts are possible within it. If $k$ parts are enough, try a smaller limit, otherwise a larger one.',
      hasCallStack: false,
      pseudo: [
        'procedure partsFor(nums, limit):',
        '  parts = 1',
        '  sum = 0',
        '  for each x in nums:',
        '    if sum + x > limit:',
        '      parts = parts + 1',
        '      sum = 0',
        '    sum = sum + x',
        '  return parts',
        'procedure smallestLargestSum(nums, k):',
        '  low = 0',
        '  high = 0',
        '  for each x in nums:',
        '    low = max(low, x)',
        '    high = high + x',
        '  while low < high:',
        '    mid = low + (high - low) / 2',
        '    if partsFor(nums, mid) <= k:',
        '      high = mid',
        '    else:',
        '      low = mid + 1',
        '  return low'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int partsFor(const vector<int>& nums, int limit) {',
        '    int parts = 1;',
        '    int sum = 0;',
        '    for (int x : nums) {',
        '        if (sum + x > limit) {',
        '            parts++;',
        '            sum = 0;',
        '        }',
        '        sum += x;',
        '    }',
        '    return parts;',
        '}',
        '',
        'int smallestLargestSum(const vector<int>& nums, int k) {',
        '    int low = 0;',
        '    int high = 0;',
        '    for (int x : nums) {',
        '        low = max(low, x);',
        '        high += x;',
        '    }',
        '    while (low < high) {',
        '        int mid = low + (high - low) / 2;',
        '        if (partsFor(nums, mid) <= k) {',
        '            high = mid;',
        '        } else {',
        '            low = mid + 1;',
        '        }',
        '    }',
        '    return low;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Turn the question around. What could you ask that has a simple yes or no as its answer?',
          answer: '"Can I cut the list into at most $k$ parts so that no part goes above this limit?"',
          choices: [
            { text: 'Can it be done with this limit?', why: 'One walk over the list answers it.', right: true },
            { text: 'Which cut is the best one?', why: 'That is the hard question, and it has very many candidates.' },
            { text: 'Is the list sorted?', why: 'It is not, and its order must stay as it is.' }
          ],
          code: ['guess a limit, count the parts it needs, and halve the range of limits'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How do you count the fewest parts for a given limit?',
          answer: 'Walk along the list and keep adding to the current part until the next number does not fit. Then begin a new part.',
          choices: [
            { text: 'Fill each part as far as the limit allows', why: 'Cutting earlier would only leave more for the later parts.', right: true },
            { text: 'Cut the list into equal lengths', why: 'Equal lengths can have very different sums.' },
            { text: 'Put the largest numbers together', why: 'The parts must be unbroken stretches.' }
          ],
          code: ['for each guessed limit:', '  walk along the list and fill parts as far as the limit allows', '  compare the number of parts with k'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The limit is $18$, the current part has sum $14$, and the next number is $10$. What happens?',
          answer: '$24$ is too much, so a new part begins with $10$.',
          choices: [
            { text: 'A new part begins with $10$', why: '$14 + 10$ is above the limit.', right: true },
            { text: 'A new part begins after $10$', why: 'Then the current part would have sum $24$.' },
            { text: '$4$ of the $10$ goes into the old part', why: 'A number cannot be split.' }
          ],
          code: ['procedure partsFor(nums, limit):', '  for each x in nums:', '    if sum + x > limit:', '      parts = parts + 1', '      sum = 0', '    sum = sum + x'],
          added: [1, 2, 3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why does `parts` start at $1$ and not at $0$?',
          answer: 'Because the first part is already open when the walk begins. The code counts a part when it opens it.',
          choices: [
            { text: 'The first part is open from the beginning', why: 'Only later parts are counted by the `if`.', right: true },
            { text: 'To leave one part spare', why: 'Nothing is left spare. The count is exact.' },
            { text: 'Because $k$ is at least $1$', why: 'That is true, but it is not why. You count parts, not $k$.' }
          ],
          code: ['procedure partsFor(nums, limit):', '  parts = 1', '  sum = 0', '  for each x in nums:', '    if sum + x > limit:', '      parts = parts + 1', '      sum = 0', '    sum = sum + x', '  return parts'],
          added: [1, 2, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'A limit needs only $2$ parts, but $k = 3$. Is the limit good enough?',
          answer: 'It is. You can cut one of the parts once more, and the sums only get smaller. So the test is `<= k`, not `== k`.',
          choices: [
            { text: 'It is, because an extra cut never makes a sum larger', why: 'With at least $k$ numbers in the list there is always a place for one more cut.', right: true },
            { text: 'It is not, because there must be exactly $3$ parts', why: 'You can always cut further to reach $3$.' },
            { text: 'It is too large and must be ruled out', why: 'A smaller limit may exist, but this one works and has to stay possible.' }
          ],
          code: ['procedure smallestLargestSum(nums, k):', '  low = 0', '  high = 0', '  for each x in nums:', '    low = max(low, x)', '    high = high + x', '  while low < high:', '    mid = low + (high - low) / 2', '    if partsFor(nums, mid) <= k:', '      high = mid', '    else:', '      low = mid + 1', '  return low'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What do the two ends of the search stand for?',
          answer: 'The largest number is the answer when every number is alone. The total is the answer when there is a single part.',
          choices: [
            { text: 'Every number alone, and everything in one part', why: 'The answer is never below the first or above the second.', right: true },
            { text: 'The first and the last number', why: 'Their values say nothing about the possible sums.' },
            { text: '$1$ and $k$', why: 'You search for a sum, not for a number of parts.' }
          ],
          code: ['procedure partsFor(nums, limit):', '  parts = 1', '  sum = 0', '  for each x in nums:', '    if sum + x > limit:', '      parts = parts + 1', '      sum = 0', '    sum = sum + x', '  return parts', 'procedure smallestLargestSum(nums, k):', '  low = 0', '  high = 0', '  for each x in nums:', '    low = max(low, x)', '    high = high + x', '  while low < high:', '    mid = low + (high - low) / 2', '    if partsFor(nums, mid) <= k:', '      high = mid', '    else:', '      low = mid + 1', '  return low'],
          added: [13, 14]
        }
      ],
      generateSteps({ nums, k }) {
        const items = nums.map((val, id) => ({ id, val }));
        const steps = [];
        let low = Math.max(...nums);
        let high = nums.reduce((a, b) => a + b, 0);
        let parts = [];
        let asks = 0;
        const push = (o) => steps.push({
          items: items.map((it) => ({ ...it })),
          trays: [{ label: 'parts', items: parts.map((p, i) => ({ id: `p${i}`, val: p.join('+') })), active: parts.length ? [parts.length - 1] : [] }],
          ...o
        });
        push({ say: `The largest number is ${low} and the total is ${high}. The answer is between these two.`, vars: { k, low, high }, pseudoLine: [10, 11, 12, 13, 14], cppLine: [18, 19, 20, 21, 22] });
        let round = 0;
        while (low < high) {
          round++;
          const mid = low + Math.floor((high - low) / 2);
          parts = [[]];
          let sum = 0;
          let from = 0;
          push({ say: `Guess a limit of ${mid}. Open the first part.`, vars: { k, low, high, mid }, pseudoLine: [16, 1, 2], cppLine: [25, 5, 6] });
          nums.forEach((x, i) => {
            const over = sum + x > mid;
            if (over && round === 1 && asks < 1) {
              asks++;
              push({
                say: `The open part has sum ${sum}. The next number is ${x}.`,
                ask: {
                  q: `The limit is ${mid}, the open part has sum ${sum}, and the next number is ${x}. What happens?`,
                  choices: [
                    { text: `A new part begins with ${x}`, why: `${sum} + ${x} = ${sum + x} is above ${mid}.`, right: true },
                    { text: `${x} joins the open part`, why: `The sum would be ${sum + x}, above the limit.` },
                    { text: `${x} goes into an earlier part`, why: 'Parts are unbroken stretches, so numbers go in order.' }
                  ]
                },
                vars: { mid, sum, parts: parts.length }, pseudoLine: 4, cppLine: 8, active: [i], range: [from, i], pointers: { x: i }
              });
            }
            if (over) {
              parts.push([]);
              sum = 0;
              from = i;
            }
            sum += x;
            parts[parts.length - 1].push(x);
            if (round === 1) push({ say: over ? `${x} does not fit. It opens part ${parts.length}.` : `${x} fits. The sum of this part is ${sum}.`, vars: { mid, sum, parts: parts.length }, pseudoLine: over ? [4, 5, 6, 7] : [4, 7], cppLine: over ? [8, 9, 10, 12] : [8, 12], active: [i], range: [from, i], pointers: { x: i } });
          });
          const got = parts.length;
          const ok = got <= k;
          if (round > 1) push({ say: `Filling the parts up to ${mid} gives ${got} part${got === 1 ? '' : 's'}.`, vars: { mid, parts: got }, pseudoLine: [3, 4, 5, 6, 7, 8], cppLine: [7, 8, 9, 10, 12, 14] });
          if (asks < 4 && mid > low) {
            asks++;
            push({
              say: `A limit of ${mid} needs ${got} part${got === 1 ? '' : 's'}.`,
              ask: {
                q: `A limit of ${mid} needs ${got} part${got === 1 ? '' : 's'}, and k is ${k}. Which limits are still possible answers?`,
                choices: [
                  { text: `${low} to ${mid}`, why: ok ? 'This limit works, and a smaller one might too.' : 'With a smaller limit you need at least as many parts.', right: ok },
                  { text: `${mid + 1} to ${high}`, why: ok ? 'They work, but they are not the smallest.' : 'This limit is too small, and so is everything below it.', right: !ok },
                  { text: `Only ${mid}`, why: ok ? 'You have not checked the smaller ones.' : 'It has just failed.' }
                ]
              },
              vars: { k, low, high, mid, parts: got }, pseudoLine: 17, cppLine: 26
            });
          }
          if (ok) high = mid;
          else low = mid + 1;
          push({ say: ok ? `${got} is at most ${k}, so ${mid} works. Try smaller: high becomes ${high}.` : `${got} is more than ${k}. Try larger: low becomes ${low}.`, vars: { k, low, high, mid }, pseudoLine: ok ? [17, 18] : [19, 20], cppLine: ok ? [26, 27] : [28, 29] });
        }
        push({ say: `One limit is left. The smallest possible largest sum is ${low}.`, vars: { k, low, high }, pseudoLine: 21, cppLine: 32, result: low });
        return steps;
      }
    }
  ],
  slips: [
    'Testing for exactly $k$ parts. Fewer parts are fine, because you can always cut again.',
    'Starting `low` at $0$ or $1$. A limit below the largest number makes the count wrong.',
    'Sorting the list. The parts must be stretches of the original order.'
  ],
  quiz: [
    {
      q: 'The list is [1, 4, 4] and $k = 3$. What is the answer?',
      choices: [
        { text: '$4$', why: 'Each number is alone, and the largest is 4.', right: true },
        { text: '$3$', why: 'That is the average. A 4 does not fit into it.' },
        { text: '$5$', why: 'With three parts nothing has to be joined.' }
      ]
    },
    {
      q: 'The list is [2, 3, 4, 5] and $k = 2$. What is the answer?',
      choices: [
        { text: '$9$', why: 'Cut after the 3 or after the 4, and the larger part is 9. Cutting after the 2 gives 12.', right: true },
        { text: '$7$', why: 'Half of the total is 7, but no cut gives 7 and 7.' },
        { text: '$12$', why: 'That is the cut 2 | 3 + 4 + 5, which is worse.' }
      ]
    },
    {
      q: 'You raise the limit. What can happen to the number of parts?',
      choices: [
        { text: 'It stays the same or goes down', why: 'Each part can hold at least as much as before. This is why halving works.', right: true },
        { text: 'It goes up', why: 'More room never needs more parts.' },
        { text: 'It can go either way', why: 'Then you could not search by halving.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log s)$',
    timeExplain: 'Each check is one walk over $n$ numbers, and the range of limits is at most the total $s$, so there are about $\\log_2 s$ checks.',
    space: '$O(1)$',
    spaceExplain: 'A sum, a count and the ends of the search.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/split-array---largest-sum',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/split-array-largest-sum'
  }
};
