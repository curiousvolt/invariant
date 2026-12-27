export default {
  slug: 'longest-subarray-with-sum-k',
  topic: 'hashing',
  title: 'Longest subarray with sum K',
  summary: 'Find the length of the longest unbroken stretch of a list whose numbers add up to exactly $k$. Numbers may be negative. If there is no such stretch, the answer is $0$.',
  defaultInput: { nums: [2, 3, -2, 4, 1, -3, 5], k: 5 },
  extraInputs: [{ nums: [5, 5, 5], k: 100 }, { nums: [0, 0, 0], k: 0 }, { nums: [1, 2, 3], k: 6 }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 3);
    const nums = Array.from({ length: n }, () => Math.floor(Math.random() * 11) - 4);
    const l = Math.floor(Math.random() * n);
    const r = l + Math.floor(Math.random() * (n - l));
    const k = Math.random() < 0.8 ? nums.slice(l, r + 1).reduce((a, b) => a + b, 0) : 40;
    return { nums, k };
  },
  expected({ nums, k }) {
    let best = 0;
    for (let i = 0; i < nums.length; i++) {
      for (let j = i, s = 0; j < nums.length; j++) {
        s += nums[j];
        if (s === k) best = Math.max(best, j - i + 1);
      }
    }
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a, int k) {',
    '    int best = 0, n = a.size();',
    '    for (int i = 0; i < n; ++i) {',
    '      long long s = 0;',
    '      for (int j = i; j < n; ++j) { s += a[j]; if (s == k) best = max(best, j - i + 1); }',
    '    }',
    '    return best;',
    '  };',
    '  vector<pair<vector<int>, int>> fixed = {{{}, 0}, {{}, 3}, {{3}, 3}, {{3}, 0}, {{0, 0, 0}, 0}, {{1, -1, 1, -1}, 0}, {{-5, 5, -5}, -5}, {{1, 2, 3}, 6}};',
    '  for (auto& f : fixed) if (longestWithSum(f.first, f.second) != ref(f.first, f.second)) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a(rand() % 30);',
    '    for (int& x : a) x = rand() % 13 - 6;',
    '    int k = rand() % 21 - 10;',
    '    if (longestWithSum(a, k) != ref(a, k)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The sum of any stretch is the difference of two running totals. That one line turns two loops into one.',
    uses: [
      { title: 'Money over days', detail: 'If you note the balance each evening, the change between any two days is one subtraction.' },
      { title: 'Distance on a road', detail: 'Milestones show the distance from the start. The distance between two towns is the difference of two milestones.' }
    ]
  },
  story: {
    title: 'Milestones instead of measuring',
    text: 'Nobody measures the road between two towns again. You read the milestone at each one and subtract. A running total is a milestone for a list: `total` after position $5$ minus `total` after position $1$ is exactly the sum of positions $2$ to $5$.'
  },
  guessFirst: {
    question: 'Your running total is $12$ now, and you want a stretch ending here that adds up to $5$. Which earlier running total are you looking for?',
    choices: ['$5$', '$7$', '$17$'],
    correctIndex: 1,
    explanation: 'The part you cut off at the front must add up to $12 - 5 = 7$. If the total was $7$ at some earlier point, everything after that point adds up to $5$.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'all-stretches',
      name: 'Try every stretch',
      wasteful: null,
      idea: 'Fix where the stretch starts. Extend it one number at a time, keep its sum, and note the length whenever the sum is $k$.',
      hasCallStack: false,
      pseudo: [
        'best = 0',
        'for i from 0 to n - 1:',
        '  sum = 0',
        '  for j from i to n - 1:',
        '    sum = sum + nums[j]',
        '    if sum == k:',
        '      best = max(best, j - i + 1)',
        'return best'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int longestWithSum(const vector<int>& nums, int k) {',
        '    int n = static_cast<int>(nums.size());',
        '    int best = 0;',
        '    for (int i = 0; i < n; ++i) {',
        '        long long sum = 0;',
        '        for (int j = i; j < n; ++j) {',
        '            sum += nums[j];',
        '            if (sum == k) {',
        '                best = max(best, j - i + 1);',
        '            }',
        '        }',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You want the longest row of neighbouring tiles that adds up to $5$. What plan cannot miss it?',
          answer: 'Try every starting tile, and from each one try every ending tile.',
          choices: [
            { text: 'Try every start with every end', why: 'Any stretch is fixed by its two ends.', right: true },
            { text: 'Pick any tiles that add up to $5$', why: 'The tiles must be next to each other.' },
            { text: 'Try only stretches that start at the first tile', why: 'The longest one may start later.' }
          ],
          code: ['try every start and every end, and keep the longest stretch with sum k'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'The start is $i$. Where can the end $j$ be?',
          answer: 'Anywhere from $i$ to the last position. A stretch may be a single number.',
          choices: [
            { text: 'From $i$ to the last position', why: 'The end is never before the start, and it may be the same position.', right: true },
            { text: 'From $i + 1$ to the last position', why: 'That misses stretches of one number.' },
            { text: 'From $0$ to $i$', why: 'Those ends lie before the start.' }
          ],
          code: ['for i from 0 to n - 1:', '  for j from i to n - 1:', '    check the stretch from i to j'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You know the sum of positions $2$ to $5$. How do you get the sum of $2$ to $6$?',
          answer: 'Add only the new number, `nums[6]`.',
          choices: [
            { text: 'Add `nums[6]` to the sum you have', why: 'Everything else in the stretch is already in the sum.', right: true },
            { text: 'Add up positions $2$ to $6$ again', why: 'It is right, but it needs a third loop.' },
            { text: 'Add $6$', why: 'You add the number at the position, not the position.' }
          ],
          code: ['for i from 0 to n - 1:', '  for j from i to n - 1:', '    sum = sum + nums[j]', '    compare sum with k'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'You move on to the next start. What happens to `sum`?',
          answer: 'It starts again at $0$, because the new stretch is empty at first.',
          choices: [
            { text: 'It goes back to $0$', why: 'Numbers before the new start do not belong to the stretch.', right: true },
            { text: 'It is kept', why: 'It would still hold the numbers of the old stretch.' },
            { text: 'It becomes $k$', why: '`k` is the goal, not the sum so far.' }
          ],
          code: ['best = 0', 'for i from 0 to n - 1:', '  sum = 0', '  for j from i to n - 1:', '    sum = sum + nums[j]', '    compare sum with k'],
          added: [0, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'The sum has just reached $k$. May you stop extending this stretch?',
          answer: 'Not yet. With negative numbers, the sum can leave $k$ and come back later in a longer stretch.',
          choices: [
            { text: 'Note the length and keep extending', why: 'For example $5, 2, -2$ hits $5$ twice.', right: true },
            { text: 'Stop, the sum can only grow', why: 'That holds only if no number is negative or zero.' },
            { text: 'Return the length at once', why: 'Another start may give a longer stretch.' }
          ],
          code: ['best = 0', 'for i from 0 to n - 1:', '  sum = 0', '  for j from i to n - 1:', '    sum = sum + nums[j]', '    if sum == k:', '      best = max(best, j - i + 1)'],
          added: [5, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'No stretch adds up to $k$. What comes back?',
          answer: '$0$, the value `best` started with.',
          choices: [
            { text: '$0$', why: 'Nothing was ever noted, so `best` never moved.', right: true },
            { text: '$-1$', why: 'The task asks for a length, and $0$ says there is none.' },
            { text: 'The closest sum', why: 'Only an exact sum counts.' }
          ],
          code: ['best = 0', 'for i from 0 to n - 1:', '  sum = 0', '  for j from i to n - 1:', '    sum = sum + nums[j]', '    if sum == k:', '      best = max(best, j - i + 1)', 'return best'],
          added: [7]
        }
      ],
      generateSteps({ nums, k }) {
        const items = nums.map((val, id) => ({ id, val }));
        const n = nums.length;
        const steps = [];
        const push = (o) => steps.push({ items: items.map((it) => ({ ...it })), ...o });
        let best = 0;
        let asks = 0;
        push({ say: `Find the longest stretch that adds up to ${k}.`, vars: { n, k, best }, pseudoLine: 0, cppLine: 6 });
        for (let i = 0; i < n; i++) {
          let sum = 0;
          for (let j = i; j < n; j++) {
            const before = sum;
            const after = sum + nums[j];
            const hit = after === k;
            const len = j - i + 1;
            if (asks < 3 && ((asks === 0 && j === i + 1) || (asks > 0 && hit))) {
              asks++;
              push({
                say: `The stretch started at position ${i}. Its sum so far is ${before}, and the next number is ${nums[j]}.`,
                ask: {
                  q: `The sum is ${before}, the next number is ${nums[j]}, and you want ${k}. After adding it, what do you do?`,
                  choices: [
                    { text: `Note length ${len}, then keep extending`, why: hit ? `${before} + (${nums[j]}) = ${k}, and a longer stretch may still work.` : `${before} + (${nums[j]}) = ${after}, which is not ${k}.`, right: hit },
                    { text: 'Just keep extending', why: hit ? `The sum is exactly ${k}, so this length must be noted.` : `The sum is ${after}, not ${k}, so there is nothing to note.`, right: !hit },
                    { text: 'Give up on this start', why: 'A later number can still bring the sum to the goal.' }
                  ]
                },
                vars: { i, j, sum: before, best }, pseudoLine: 3, cppLine: 9, active: [j], range: [i, j], pointers: { i, j }
              });
            }
            sum = after;
            if (hit) best = Math.max(best, len);
            push({
              say: hit ? `The sum of positions ${i} to ${j} is ${k}. Its length is ${len}, and the best is ${best}.` : `The sum of positions ${i} to ${j} is ${sum}.`,
              vars: { i, j, sum, best }, pseudoLine: hit ? [4, 5, 6] : [4, 5], cppLine: hit ? [10, 11, 12] : [10, 11], active: [j], range: [i, j], found: hit ? Array.from({ length: len }, (_, t) => i + t) : [], pointers: { i, j }
            });
          }
        }
        push({ say: best ? `The longest stretch with sum ${k} has ${best} number${best === 1 ? '' : 's'}.` : `No stretch adds up to ${k}, so the answer is 0.`, vars: { k, best }, pseudoLine: 7, cppLine: 16, result: best });
        return steps;
      }
    },
    {
      id: 'prefix-map',
      name: 'Running total and a map',
      wasteful: 'Every start adds up the same numbers again. One running total already knows the sum of every stretch.',
      idea: 'Keep a running `total`. A stretch ending here adds up to $k$ exactly when the total was `total - k` at some earlier point. A map remembers the first place each total was seen.',
      hasCallStack: false,
      pseudo: [
        'first = empty map',
        'first[0] = -1',
        'total = 0',
        'best = 0',
        'for i from 0 to n - 1:',
        '  total = total + nums[i]',
        '  need = total - k',
        '  if need is in first:',
        '    best = max(best, i - first[need])',
        '  if total is not in first:',
        '    first[total] = i',
        'return best'
      ],
      cpp: [
        '#include <vector>',
        '#include <unordered_map>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int longestWithSum(const vector<int>& nums, int k) {',
        '    unordered_map<long long, int> first;',
        '    first[0] = -1;',
        '    long long total = 0;',
        '    int best = 0;',
        '    int n = static_cast<int>(nums.size());',
        '    for (int i = 0; i < n; ++i) {',
        '        total += nums[i];',
        '        long long need = total - k;',
        '        if (first.count(need)) {',
        '            best = max(best, i - first[need]);',
        '        }',
        '        if (!first.count(total)) {',
        '            first[total] = i;',
        '        }',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'The total up to today is $12$. Nine days ago it was $7$. What do the days since then add up to?',
          answer: '$12 - 7 = 5$. A stretch is the difference of two totals.',
          choices: [
            { text: '$5$', why: 'Take away what was already there.', right: true },
            { text: '$19$', why: 'Adding the totals counts the early days twice.' },
            { text: 'You must add the nine days again', why: 'The two totals already contain the answer.' }
          ],
          code: ['keep a running total and look for an earlier total that is exactly k smaller'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What does one walk over the list do at each number?',
          answer: 'It adds the number to the total, asks about earlier totals, and notes the current one.',
          choices: [
            { text: 'Update the total, ask, then note it', why: 'Every stretch that ends here is covered by that one question.', right: true },
            { text: 'Restart the total', why: 'The total must keep running from the start of the list.' },
            { text: 'Try all earlier starts one by one', why: 'The map answers for all of them at once.' }
          ],
          code: ['for i from 0 to n - 1:', '  total = total + nums[i]', '  look for an earlier total', '  note this total'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The total is $9$ and $k = 5$. Which earlier total do you look for?',
          answer: '`need = 9 - 5 = 4`.',
          choices: [
            { text: '$4$', why: 'Cutting off a front part that adds up to $4$ leaves $5$.', right: true },
            { text: '$5$', why: 'That would leave a stretch with sum $4$.' },
            { text: '$14$', why: 'You need to take $k$ away, not add it.' }
          ],
          code: ['for i from 0 to n - 1:', '  total = total + nums[i]', '  need = total - k', '  if need is in first: measure the stretch', '  note this total'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'The total was $4$ after position $1$ and again after position $3$. Which position should the map keep for $4$?',
          answer: 'Position $1$, the first one. It gives the longer stretch.',
          choices: [
            { text: 'The first position, $1$', why: 'The earlier the cut, the longer what remains.', right: true },
            { text: 'The last position, $3$', why: 'That gives the shortest stretch.' },
            { text: 'Both', why: 'It is not wrong, but the later one can never win.' }
          ],
          code: ['first = empty map', 'total = 0', 'best = 0', 'for i from 0 to n - 1:', '  total = total + nums[i]', '  need = total - k', '  if need is in first:', '    best = max(best, i - first[need])', '  note this total, if it is new'],
          added: [0, 1, 2, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'The total here is $8$, and $8$ is already in the map. What do you do about noting it?',
          answer: 'Nothing. Writing it again would move the first position to a later one.',
          choices: [
            { text: 'Leave the old entry alone', why: 'Only the first position is useful for the longest stretch.', right: true },
            { text: 'Overwrite it with the current position', why: 'Later stretches would come out too short.' },
            { text: 'Delete it', why: 'You would lose a cut that may still be needed.' }
          ],
          code: ['first = empty map', 'total = 0', 'best = 0', 'for i from 0 to n - 1:', '  total = total + nums[i]', '  need = total - k', '  if need is in first:', '    best = max(best, i - first[need])', '  if total is not in first:', '    first[total] = i'],
          added: [8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list is $[1, 2, 3]$ and $k = 6$. After the last number the total is $6$, so you look for $0$. Where does a total of $0$ come from?',
          answer: 'From before the first number. Put `first[0] = -1` in the map at the start. Then the length is $2 - (-1) = 3$.',
          choices: [
            { text: 'From before the list begins, so store $0$ at position $-1$', why: 'Cutting nothing off is also a cut.', right: true },
            { text: 'It never happens, so the answer is $0$', why: 'The whole list adds up to $6$, so the answer must be $3$.' },
            { text: 'Store $0$ at position $0$', why: 'The length would come out as $2$, one too short.' }
          ],
          code: ['first = empty map', 'first[0] = -1', 'total = 0', 'best = 0', 'for i from 0 to n - 1:', '  total = total + nums[i]', '  need = total - k', '  if need is in first:', '    best = max(best, i - first[need])', '  if total is not in first:', '    first[total] = i', 'return best'],
          added: [1, 11]
        }
      ],
      generateSteps({ nums, k }) {
        const items = nums.map((val, id) => ({ id, val }));
        const n = nums.length;
        const first = new Map([[0, -1]]);
        const steps = [];
        const push = ({ key, ...o }) => {
          const keys = [...first.keys()];
          steps.push({
            items: items.map((it) => ({ ...it })),
            trays: [{ label: 'first (total: position)', items: keys.map((t) => ({ id: `t${t}`, val: `${t}: ${first.get(t)}` })), active: key !== undefined && first.has(key) ? [keys.indexOf(key)] : [] }],
            ...o
          });
        };
        let total = 0;
        let best = 0;
        let asks = 0;
        push({ key: 0, say: 'Before the list begins the total is 0. Note that at position -1.', vars: { k, total, best }, pseudoLine: [0, 1, 2, 3], cppLine: [6, 7, 8, 9] });
        for (let i = 0; i < n; i++) {
          total += nums[i];
          const need = total - k;
          const hit = first.has(need);
          if (asks < 3 && (i === 1 || (hit && i > 0))) {
            asks++;
            push({
              say: `Add ${nums[i]}. The total is now ${total}.`,
              ask: {
                q: `The total is ${total} and you want a stretch with sum ${k}. Look at the map. Is there one that ends at position ${i}?`,
                choices: [
                  { text: `There is, because ${need} is in the map`, why: hit ? `Everything after position ${first.get(need)} adds up to ${k}.` : `${need} is not in the map.`, right: hit },
                  { text: `There is none, because ${need} is not in the map`, why: hit ? `${need} is in the map, at position ${first.get(need)}.` : `Only an earlier total of ${total} - (${k}) = ${need} would do.`, right: !hit },
                  { text: 'You must add up the earlier numbers to know', why: 'The totals in the map already tell you.' }
                ]
              },
              vars: { i, total, k, best }, pseudoLine: 5, cppLine: 12, active: [i], pointers: { i }
            });
          }
          if (hit) {
            const from = first.get(need);
            const len = i - from;
            best = Math.max(best, len);
            push({ key: need, say: `${total} - (${k}) = ${need}, first seen at position ${from}. So positions ${from + 1} to ${i} add up to ${k}: length ${len}. The best is ${best}.`, vars: { i, total, need, best }, pseudoLine: [6, 7, 8], cppLine: [13, 14, 15], active: [i], found: Array.from({ length: len }, (_, t) => from + 1 + t), pointers: { i } });
          } else {
            push({ say: `The total is ${total}. An earlier total of ${need} would be needed, and there is none.`, vars: { i, total, need, best }, pseudoLine: [6, 7], cppLine: [13, 14], active: [i], pointers: { i } });
          }
          if (!first.has(total)) {
            first.set(total, i);
            push({ key: total, say: `${total} is a new total. Note that it was first seen at position ${i}.`, vars: { i, total, best }, pseudoLine: [9, 10], cppLine: [17, 18], active: [i], pointers: { i } });
          } else {
            push({ key: total, say: `${total} is already in the map at position ${first.get(total)}. Keep that earlier position.`, vars: { i, total, best }, pseudoLine: 9, cppLine: 17, active: [i], pointers: { i } });
          }
        }
        push({ say: best ? `The longest stretch with sum ${k} has ${best} number${best === 1 ? '' : 's'}.` : `No stretch adds up to ${k}, so the answer is 0.`, vars: { k, best }, pseudoLine: 11, cppLine: 21, result: best });
        return steps;
      }
    }
  ],
  slips: [
    'Leaving out `first[0] = -1`, which misses every stretch that starts at position $0$.',
    'Overwriting an old position with a newer one, which shortens later stretches.',
    'Using a sliding window although there are negative numbers. It relies on the sum only growing.'
  ],
  quiz: [
    {
      q: 'The list is [0, 0, 0] and $k = 0$. What is the answer?',
      choices: [
        { text: '$3$', why: 'The whole list adds up to 0. Keeping the first position, $-1$, gives $2 - (-1) = 3$.', right: true },
        { text: '$1$', why: 'That is what you get if the entry for total 0 is overwritten each time.' },
        { text: '$0$', why: 'Each single 0 already works, so the answer is at least 1.' }
      ]
    },
    {
      q: 'For [3, 1, -1, 4] and $k = 3$, which stretch is the longest with that sum?',
      choices: [
        { text: '$3, 1, -1$', why: 'It adds up to 3 and has three numbers.', right: true },
        { text: '$3$', why: 'It works, but a longer stretch adds up to 3 as well.' },
        { text: '$-1, 4$', why: 'It adds up to 3, but has only two numbers.' }
      ]
    },
    {
      q: 'You want to know how many stretches have sum $k$, not the longest one. What should the map keep?',
      choices: [
        { text: 'How many times each total was seen', why: 'Each earlier copy of the needed total gives one more stretch.', right: true },
        { text: 'The first position of each total', why: 'That finds one stretch and misses the others.' },
        { text: 'The largest total', why: 'You look for one exact total, not a large one.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$ average',
    timeExplain: 'One walk with one or two quick map operations per number. Trying every stretch takes about $n^2 / 2$ steps.',
    space: '$O(n)$',
    spaceExplain: 'Every position can produce a new total, and each new total is stored.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/longest-subarray-with-sum-k',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/longest-subarray-with-sum-k'
  }
};
