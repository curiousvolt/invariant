// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
// A table with one row: the places on top, their values below.
const table = (values, hot = [], from = []) => ({ rows: [values.map((_, i) => i), values.map((v) => (v === true ? 'yes' : v === false ? '·' : v))], active: hot.map((i) => [1, i]), done: from.map((i) => [1, i]) });
// Each cell of a grid is a tile with an id of its own.
const asTiles = (grid) => ({ ...grid, rows: grid.rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))) });

export default {
  slug: 'longest-increasing-subsequence',
  topic: 'dp',
  title: 'Longest Increasing Subsequence',
  summary: 'Cross out some numbers of a list and keep the order of the rest. The rest must grow strictly from number to number. How many numbers can remain at most?',
  defaultInput: { nums: [4, 9, 2, 6, 3, 7] },
  extraInputs: [{ nums: [5] }, { nums: [3, 3, 3] }, { nums: [5, 4, 3, 2] }, { nums: [0, 1, 0, 3, 2, 3] }],
  makeInput() {
    return { nums: Array.from({ length: 5 + Math.floor(Math.random() * 2) }, () => 1 + Math.floor(Math.random() * 12)) };
  },
  expected({ nums }) {
    // try every selection
    let best = 0;
    for (let pick = 0; pick < 2 ** nums.length; pick++) {
      const kept = nums.filter((_, i) => (pick >> i) & 1);
      if (kept.every((x, i) => i === 0 || kept[i - 1] < x)) best = Math.max(best, kept.length);
    }
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& v) {',
    '    int best = 0;',
    '    for (int pick = 0; pick < (1 << v.size()); ++pick) {',
    '      int count = 0, last = -1000000;',
    '      bool ok = true;',
    '      for (size_t i = 0; i < v.size(); ++i) if (pick >> i & 1) { ok = ok && v[i] > last; last = v[i]; ++count; }',
    '      if (ok && count > best) best = count;',
    '    }',
    '    return best;',
    '  };',
    '  if (longestIncreasing({10, 9, 2, 5, 3, 7, 101, 18}) != 4 || longestIncreasing({0, 1, 0, 3, 2, 3}) != 4) return 1;',
    '  if (longestIncreasing({7, 7, 7, 7}) != 1 || longestIncreasing({1}) != 1 || longestIncreasing({-3, -2, -1}) != 3) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> v(1 + rand() % 10);',
    '    for (int& x : v) x = rand() % 12 - 5;',
    '    if (longestIncreasing(v) != ref(v)) return 1;',
    '  }',
    '  vector<int> up(1500);',
    '  for (int i = 0; i < 1500; ++i) up[i] = i;',
    '  if (longestIncreasing(up) != 1500) return 1;',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The slow way compares each number with all before it. The fast way keeps one short sorted list and forgets everything else.',
    uses: [
      { title: 'Stacking boxes', detail: 'Sort boxes by width. The longest growing row of heights is the tallest nested set.' },
      { title: 'Finding what stayed in order', detail: 'A list was mixed up. The longest growing part shows which entries need not be moved.' }
    ]
  },
  story: {
    title: 'A small ending is a good ending',
    text: 'Somebody reads numbers to you, and you build growing rows. Two rows have three numbers each. One ends with $9$, the other with $5$. The one with $5$ is never worse: whatever fits after $9$ fits after $5$ as well. So for each length you only need to know the smallest number with which such a row can end. These endings are sorted by themselves, so you can search them quickly.'
  },
  guessFirst: {
    question: 'Two growing rows of length $3$ are possible so far. One ends with $8$, the other with $5$. Which one should you remember?',
    choices: ['The one that ends with $8$', 'The one that ends with $5$', 'Both'],
    correctIndex: 1,
    explanation: 'Every number that can follow $8$ can also follow $5$, and some more can.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'look-back',
      name: 'Look back at all numbers before',
      wasteful: null,
      idea: '`best[i]` is the length of the longest growing row that ends with the number at place $i$. Look at all smaller numbers before it, take the longest of their rows, and add one.',
      hasCallStack: false,
      pseudo: [
        'procedure longestIncreasing(nums):',
        '  n = length of nums',
        '  best = array of size n filled with 1',
        '  longest = 0',
        '  for i from 0 to n - 1:',
        '    for j from 0 to i - 1:',
        '      if nums[j] < nums[i]:',
        '        best[i] = max(best[i], best[j] + 1)',
        '    longest = max(longest, best[i])',
        '  return longest'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int longestIncreasing(vector<int> nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    vector<int> best(n, 1);',
        '    int longest = 0;',
        '    for (int i = 0; i < n; ++i) {',
        '        for (int j = 0; j < i; ++j) {',
        '            if (nums[j] < nums[i]) {',
        '                best[i] = max(best[i], best[j] + 1);',
        '            }',
        '        }',
        '        longest = max(longest, best[i]);',
        '    }',
        '    return longest;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you have to know about a row before you can put a new number behind it?',
          answer: 'Its last number, and how long it is.',
          choices: [
            { text: 'Its last number and its length', why: 'The numbers before the last one no longer matter.', right: true },
            { text: 'All its numbers', why: 'The new number is compared only with the last one.' },
            { text: 'Only its length', why: 'Then you would not know whether the new number fits.' }
          ],
          code: ['for each number: the longest growing row that ends with it'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'A row ends with the number at place $i$. Where can the number before it stand?',
          answer: 'At any earlier place. So look at all of them.',
          choices: [
            { text: 'At any earlier place', why: 'Numbers in between may be crossed out.', right: true },
            { text: 'Only directly before it', why: 'A subsequence may have gaps.' },
            { text: 'At any place', why: 'The order must be kept, so it has to stand earlier.' }
          ],
          code: ['for each place i:', '  for each earlier place j:', '    could the row that ends at j go on with nums[i]?'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The number at place $j$ is smaller, and its row has length $3$. What does this offer for place $i$?',
          answer: 'A row of length $4$.',
          choices: [
            { text: 'Length $4$', why: 'The new number stands behind the row.', right: true },
            { text: 'Length $3$', why: 'The new number counts too.' },
            { text: 'Length $4$, and no other $j$ has to be checked', why: 'A later $j$ may offer more.' }
          ],
          code: ['for each place i:', '  for each earlier place j with a smaller number:', '    best[i] = max(best[i], best[j] + 1)'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'With what do you fill `best` at the start?',
          answer: 'With $1$. Every number is a row by itself.',
          choices: [
            { text: 'With $1$', why: 'It holds even if no earlier number is smaller.', right: true },
            { text: 'With $0$', why: 'Then the number itself would be missing.' },
            { text: 'With the numbers of the list', why: 'The array holds lengths.' }
          ],
          code: ['n = length of nums', 'best = array of size n filled with 1', 'for i from 0 to n - 1:', '  for each earlier place j with a smaller number:', '    best[i] = max(best[i], best[j] + 1)'],
          added: [0, 1, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'The row must grow strictly. Which condition is right?',
          answer: '`nums[j] < nums[i]`. Equal numbers do not fit.',
          choices: [
            { text: '`nums[j] < nums[i]`', why: 'Strictly growing means: really larger each time.', right: true },
            { text: '`nums[j] <= nums[i]`', why: 'Then $3, 3, 3$ would count as a growing row.' },
            { text: '`best[j] < best[i]`', why: 'The numbers decide whether they fit, not the lengths.' }
          ],
          code: ['n = length of nums', 'best = array of size n filled with 1', 'for i from 0 to n - 1:', '  for j from 0 to i - 1:', '    if nums[j] < nums[i]:', '      best[i] = max(best[i], best[j] + 1)'],
          added: [3, 4, 5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Is the answer the last value, `best[n - 1]`?',
          answer: 'Not always. The longest row can end anywhere, so keep the largest value.',
          choices: [
            { text: 'The largest value of all', why: 'With $1, 2, 3, 0$ the longest row ends at the $3$.', right: true },
            { text: 'The last value', why: 'It is only about rows that end with the last number.' },
            { text: 'The sum of all values', why: 'The values stand for different rows.' }
          ],
          code: ['procedure longestIncreasing(nums):', '  n = length of nums', '  best = array of size n filled with 1', '  longest = 0', '  for i from 0 to n - 1:', '    for j from 0 to i - 1:', '      if nums[j] < nums[i]:', '        best[i] = max(best[i], best[j] + 1)', '    longest = max(longest, best[i])', '  return longest'],
          added: [3, 8, 9]
        }
      ],
      generateSteps({ nums }) {
        const n = nums.length;
        const best = Array(n).fill(1);
        const steps = [];
        let longest = 0;
        let asks = 0;
        const push = (o, hot = [], from = [], known = n) => steps.push({ items: nums.map((val, id) => ({ id, val })), active: hot, special: Object.fromEntries(from.map((j) => [j, 'fits'])), grid: asTiles(table(best.map((v, i) => (i < known ? v : '·')), hot, from)), ...o });
        push({ say: 'Below the numbers stands the length of the longest growing row that ends there.', vars: { n, longest }, pseudoLine: [1, 2, 3], cppLine: [5, 6, 7] }, [], [], 0);
        for (let i = 0; i < n; i++) {
          const fits = nums.map((_, j) => j).filter((j) => j < i && nums[j] < nums[i]);
          const value = 1 + Math.max(0, ...fits.map((j) => best[j]));
          if (asks < 3 && i > 1 && fits.length) {
            asks++;
            push({
              say: `Now the ${nums[i]}. The marked numbers before it are smaller.`,
              ask: { q: `The rows that end with a smaller number have the lengths ${fits.map((j) => best[j]).join(', ')}. How long is the longest row that ends with ${nums[i]}?`, choices: [
                { text: `${value}`, why: `The longest of them has ${value - 1}, and ${nums[i]} comes on top.`, right: true },
                ...others(value, [[value - 1, `The ${nums[i]} itself counts too.`], [fits.length + 1, 'The smaller numbers need not grow among themselves.'], [value + 1, 'One number makes the row one longer.']])
              ] },
              vars: { i, longest }, pseudoLine: [4, 5, 6], cppLine: [8, 9, 10]
            }, [i], fits, i);
          }
          best[i] = value;
          longest = Math.max(longest, value);
          push({ say: fits.length ? `The best row before ${nums[i]} has length ${value - 1}, so this one has ${value}. Longest so far: ${longest}.` : `There is no smaller number before ${nums[i]}. It stands alone: 1.`, vars: { i, longest }, pseudoLine: fits.length ? [4, 5, 6, 7, 8] : [4, 5, 6, 8], cppLine: fits.length ? [8, 9, 10, 11, 14] : [8, 9, 10, 14] }, [i], fits, i + 1);
        }
        push({ say: `The longest growing row has ${longest} number${longest === 1 ? '' : 's'}.`, vars: { longest }, pseudoLine: 9, cppLine: 16, result: longest });
        return steps;
      }
    },
    {
      id: 'smallest-endings',
      name: 'Keep the smallest ending for each length',
      wasteful: 'The first way goes through all earlier numbers for each number. With $100000$ numbers that makes billions of comparisons.',
      idea: '`tails` holds at place $k$ the smallest number with which a growing row of $k + 1$ numbers can end. This list is always sorted. Each new number replaces the first ending that is not smaller, or is appended. Binary search finds the place.',
      hasCallStack: false,
      pseudo: [
        'procedure longestIncreasing(nums):',
        '  tails = empty list',
        '  for each x in nums:',
        '    low = 0',
        '    high = length of tails',
        '    while low < high:',
        '      mid = floor((low + high) / 2)',
        '      if tails[mid] < x:',
        '        low = mid + 1',
        '      else:',
        '        high = mid',
        '    if low == length of tails:',
        '      append x to tails',
        '    else:',
        '      tails[low] = x',
        '  return length of tails'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int longestIncreasing(vector<int> nums) {',
        '    vector<int> tails;',
        '    for (int x : nums) {',
        '        int low = 0;',
        '        int high = static_cast<int>(tails.size());',
        '        while (low < high) {',
        '            int mid = (low + high) / 2;',
        '            if (tails[mid] < x) {',
        '                low = mid + 1;',
        '            } else {',
        '                high = mid;',
        '            }',
        '        }',
        '        if (low == static_cast<int>(tails.size())) {',
        '            tails.push_back(x);',
        '        } else {',
        '            tails[low] = x;',
        '        }',
        '    }',
        '    return static_cast<int>(tails.size());',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you remember for each length?',
          answer: 'The smallest number with which a growing row of this length can end.',
          choices: [
            { text: 'The smallest possible ending', why: 'The most numbers can follow it.', right: true },
            { text: 'The largest possible ending', why: 'Few numbers can follow a large one.' },
            { text: 'All rows of this length', why: 'There can be a huge number of them.' }
          ],
          code: ['for each length: the smallest number with which such a row can end'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What do you do with each new number $x$?',
          answer: 'Find the longest row to which it fits, and note $x$ as the ending of the next length.',
          choices: [
            { text: 'Find its place among the endings', why: 'All endings that are smaller than $x$ can go on with $x$.', right: true },
            { text: 'Always append it', why: 'It fits behind the longest row only if it is larger than its ending.' },
            { text: 'Leave it out if it does not fit at the end', why: 'It can improve a shorter row.' }
          ],
          code: ['tails = empty list', 'for each x in nums:', '  find the first ending that is not smaller than x', '  put x there'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The endings are $2, 5, 9$. Now comes $6$. What changes?',
          answer: 'The $9$ becomes $6$: a row of three numbers can now end with $6$.',
          choices: [
            { text: '$9$ becomes $6$', why: '$6$ goes on from the row that ends with $5$.', right: true },
            { text: '$5$ becomes $6$', why: '$5$ is the better ending for two numbers.' },
            { text: '$6$ is inserted, and there are four endings', why: 'A row of four numbers has not been found.' }
          ],
          code: ['tails = empty list', 'for each x in nums:', '  low = place of the first ending that is not smaller than x', '  if there is one: tails[low] = x', '  if there is none: append x to tails'],
          added: [2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why may you use binary search in `tails`?',
          answer: 'It is always sorted: a longer row has a larger smallest ending.',
          choices: [
            { text: 'Because it is always sorted', why: 'Drop the last number of a longer row, and you get a shorter one with a smaller ending.', right: true },
            { text: 'Because the numbers come sorted', why: 'They come in any order.' },
            { text: 'Because you sort it after each number', why: 'That is not needed. It never gets out of order.' }
          ],
          code: ['tails = empty list', 'for each x in nums:', '  low = 0', '  high = length of tails', '  halve the range until low == high', '  if low == length of tails:', '    append x to tails', '  else:', '    tails[low] = x'],
          added: [2, 3, 4, 5, 6, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'You look at the ending in the middle, and it is equal to $x$. Where do you go on?',
          answer: 'To the left, with this place included. Equal numbers cannot follow each other, so $x$ takes its place.',
          choices: [
            { text: 'To the left, and keep the place', why: 'You look for the first ending that is not smaller.', right: true },
            { text: 'To the right', why: 'Then $x$ would stand behind an equal number.' },
            { text: 'Append $x$ at the end', why: 'It need not be larger than the last ending.' }
          ],
          code: ['tails = empty list', 'for each x in nums:', '  low = 0', '  high = length of tails', '  while low < high:', '    mid = floor((low + high) / 2)', '    if tails[mid] < x:', '      low = mid + 1', '    else:', '      high = mid', '  if low == length of tails:', '    append x to tails', '  else:', '    tails[low] = x'],
          added: [4, 5, 6, 7, 8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'At the end, is `tails` itself one of the longest rows?',
          answer: 'Not in general. Only its length is right.',
          choices: [
            { text: 'Only its length is right', why: 'For $2, 5, 1$ it holds $1, 5$, but the $1$ comes after the $5$.', right: true },
            { text: 'It is always one of the longest rows', why: 'Its numbers can stem from different rows.' },
            { text: 'It is the row with the smallest numbers', why: 'Its numbers need not even stand in this order in the list.' }
          ],
          code: ['procedure longestIncreasing(nums):', '  tails = empty list', '  for each x in nums:', '    low = 0', '    high = length of tails', '    while low < high:', '      mid = floor((low + high) / 2)', '      if tails[mid] < x:', '        low = mid + 1', '      else:', '        high = mid', '    if low == length of tails:', '      append x to tails', '    else:', '      tails[low] = x', '  return length of tails'],
          added: [0, 15]
        }
      ],
      generateSteps({ nums }) {
        const tails = [];
        const steps = [];
        let asks = 0;
        const push = (o, i, hot = []) => steps.push({ items: nums.map((val, id) => ({ id, val })), active: i === undefined ? [] : [i], grid: asTiles({ rows: [['length', ...tails.map((_, k) => k + 1)], ['ending', ...tails]], active: hot.map((k) => [1, k + 1]) }), ...o });
        push({ say: 'The list of smallest endings is still empty.', vars: { endings: 0 }, pseudoLine: 1, cppLine: 4 });
        nums.forEach((x, i) => {
          const k = tails.findIndex((t) => t >= x);
          const at = k < 0 ? tails.length : k;
          if (asks < 3 && tails.length > 1) {
            asks++;
            const right = k < 0 ? `It is appended as length ${at + 1}` : tails[at] === x ? `It takes the place of the equal ending of length ${at + 1}` : `It replaces the ${tails[at]}`;
            const wrong = [
              ...(k < 0 ? [] : [[`It is appended as length ${tails.length + 1}`, `The last ending, ${tails.at(-1)}, is not smaller than ${x}.`]]),
              ...tails.map((t, p) => [`It replaces the ${t}`, p < at ? `${t} is the better ending for this length, since it is smaller.` : k < 0 ? '' : `It fits already for a shorter length.`]).filter((_, p) => p !== at),
              ['It is left out', 'Every number is noted somewhere.']
            ].slice(0, 2);
            push({
              say: `Now comes ${x}. The endings are ${tails.join(', ')}.`,
              ask: { q: `The endings are ${tails.join(', ')}, and ${x} comes. What happens to it?`, choices: [
                { text: right, why: k < 0 ? `It is larger than all endings, so the longest row grows.` : `${tails[at]} is the first ending that is not smaller than ${x}.`, right: true },
                ...wrong.map(([text, why]) => ({ text, why }))
              ] },
              vars: { x, endings: tails.length }, pseudoLine: [2, 3, 4], cppLine: [5, 6, 7]
            }, i);
          }
          const old = tails[at];
          tails[at] = x;
          push({ say: k < 0 ? `${x} is larger than all endings. Append it: length ${at + 1} is possible.` : old === x ? `${x} is there already as the ending of length ${at + 1}. Nothing changes.` : `The first ending that is not smaller is ${old}. Now length ${at + 1} can end with ${x}.`, vars: { x, low: at, endings: tails.length }, pseudoLine: k < 0 ? [5, 6, 7, 8, 9, 10, 11, 12] : [5, 6, 7, 8, 9, 10, 11, 13, 14], cppLine: k < 0 ? [8, 9, 10, 11, 12, 13, 16, 17] : [8, 9, 10, 11, 12, 13, 16, 18, 19] }, i, [at]);
        });
        push({ say: `There are endings for ${tails.length} length${tails.length === 1 ? '' : 's'}. So the longest growing row has ${tails.length}.`, vars: { endings: tails.length }, pseudoLine: 15, cppLine: 22, result: tails.length });
        return steps;
      }
    }
  ],
  slips: [
    'Returning the value of the last place. The longest row can end earlier.',
    'Letting equal numbers follow each other.',
    'Taking `tails` for the row itself. Only its length is right.'
  ],
  quiz: [
    {
      q: 'What is the answer for $5, 1, 4, 2, 3$?',
      choices: [
        { text: '$3$', why: '$1, 2, 3$.', right: true },
        { text: '$2$', why: '$1, 2, 3$ is longer than $1, 4$.' },
        { text: '$4$', why: 'After $4$ no larger number follows.' }
      ]
    },
    {
      q: 'Now equal numbers may follow each other. What do you change in the fast version?',
      choices: [
        { text: 'Search for the first ending that is larger than $x$', why: 'An equal ending can then go on with $x$.', right: true },
        { text: 'Remove all equal numbers first', why: 'Then they could no longer be counted.' },
        { text: 'Sort the list first', why: 'The order must be kept.' }
      ]
    },
    {
      q: 'A list has $100000$ numbers. Which version do you take?',
      choices: [
        { text: 'The one with the smallest endings', why: 'About $100000 \\cdot 17$ steps.', right: true },
        { text: 'The one that looks back', why: 'That makes about $5$ billion comparisons.' },
        { text: 'It makes no difference', why: 'The first one is thousands of times slower.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log n)$',
    timeExplain: 'Each of the $n$ numbers needs one binary search. Looking back at all numbers takes $O(n^2)$.',
    space: '$O(n)$',
    spaceExplain: 'There are at most as many endings as numbers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/longest-increasing-subsequence',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/longest-increasing-subsequence'
  }
};
