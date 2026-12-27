export default {
  slug: 'top-k-frequent-elements',
  topic: 'heaps',
  title: 'Top K Frequent Elements',
  summary: 'Find the $k$ numbers that appear most often in a list, the most frequent one first. Numbers that appear equally often may come in any order.',
  defaultInput: { nums: [4, 9, 4, 2, 9, 4], k: 2 },
  makeInput() {
    const pool = Array.from({ length: 9 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const shapes = [[3, 2, 1], [4, 2, 1], [4, 3, 1], [5, 2, 1], [3, 1], [4, 3]];
    const counts = shapes[Math.floor(Math.random() * shapes.length)];
    const nums = counts.flatMap((c, i) => Array(c).fill(pool[i])).sort(() => Math.random() - 0.5);
    return { nums, k: 1 + Math.floor(Math.random() * (counts.length - 1 || 1)) };
  },
  expected({ nums, k }) {
    const times = (x) => nums.filter((y) => y === x).length;
    const left = [...new Set(nums)];
    const out = [];
    while (out.length < k && left.length) {
      let at = 0;
      for (let i = 1; i < left.length; i++) if (times(left[i]) > times(left[at])) at = i;
      out.push(left.splice(at, 1)[0]);
    }
    return out;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <map>',
    '#include <set>',
    'int main() {',
    '  auto check = [](const vector<int>& a, int k) {',
    '    map<int, int> f;',
    '    for (int x : a) f[x]++;',
    '    vector<int> want;',
    '    for (auto& p : f) want.push_back(p.second);',
    '    sort(want.begin(), want.end());',
    '    reverse(want.begin(), want.end());',
    '    vector<int> got = topK(a, k);',
    '    if ((int)got.size() != k || (int)set<int>(got.begin(), got.end()).size() != k) return false;',
    '    for (int i = 0; i < k; ++i) if (!f.count(got[i]) || f[got[i]] != want[i]) return false;',
    '    return true;',
    '  };',
    '  if (!check({7}, 1)) return 1;',
    '  if (!check({1, 2, 3}, 3)) return 1;',
    '  if (!check({-1, -1, 4}, 1)) return 1;',
    '  if (!check({5, 5, 5, 5}, 1)) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a(1 + rand() % 30);',
    '    for (int& x : a) x = rand() % 9 - 4;',
    '    int d = set<int>(a.begin(), a.end()).size();',
    '    if (!check(a, 1 + rand() % d)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'First count, then ask the counts a question. Many "most common" tasks are these two moves.',
    uses: [
      { title: 'Most used words', detail: 'Count every word of a text and show the ten that come up most.' },
      { title: 'Busy pages', detail: 'Count the visits to each page of a site, then list the few that get most of them.' }
    ]
  },
  story: {
    title: 'When the value is small, let it be the position',
    text: 'A count can never be larger than the length of the list. So the counts can be used as positions: numbers seen $3$ times go on shelf $3$, numbers seen once go on shelf $1$. Walk along the shelves from the top and the numbers come out in order, with nothing ever compared. A heap that keeps only $k$ numbers is another good way when the list is very long and $k$ is small.'
  },
  guessFirst: {
    question: 'A list has $1{,}000$ numbers. You count how often each one appears. What is the largest count that is possible?',
    choices: [
      'As large as the largest number in the list',
      'There is no limit',
      '$1{,}000$'
    ],
    correctIndex: 2,
    explanation: 'Even if every item is the same number, it appears $1{,}000$ times and not more. That small limit is what makes the fast version possible.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'sort-counts',
      name: 'Count, then sort the counts',
      wasteful: null,
      idea: 'Count every number with a map. Turn the map into a list of pairs (count, number), sort it, and take the first $k$ from the big end.',
      hasCallStack: false,
      pseudo: [
        'freq = empty map',
        'for each x in nums:',
        '  freq[x] = freq[x] + 1',
        'pairs = empty list',
        'for each (x, times) in freq:',
        '  append [times, x] to pairs',
        'sort pairs',
        'reverse pairs',
        'answer = empty list',
        'for i from 0 to k - 1:',
        '  append pairs[i][1] to answer',
        'return answer'
      ],
      cpp: [
        '#include <vector>',
        '#include <unordered_map>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'vector<int> topK(const vector<int>& nums, int k) {',
        '    unordered_map<int, int> freq;',
        '    for (int x : nums) {',
        '        freq[x]++;',
        '    }',
        '    vector<pair<int, int>> pairs;',
        '    for (auto& [x, times] : freq) {',
        '        pairs.push_back({times, x});',
        '    }',
        '    sort(pairs.begin(), pairs.end());',
        '    reverse(pairs.begin(), pairs.end());',
        '    vector<int> answer;',
        '    for (int i = 0; i < k; ++i) {',
        '        answer.push_back(pairs[i].second);',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'A box holds many votes. You want the two names with the most. What are the two stages?',
          answer: 'Count the votes for each name, then compare the counts.',
          choices: [
            { text: 'Count each name, then rank the counts', why: 'You cannot rank names before you know their counts.', right: true },
            { text: 'Sort the votes by name and take the first two', why: 'The alphabet has nothing to do with the number of votes.' },
            { text: 'Take the first two votes', why: 'Those are just whoever happened to be on top.' }
          ],
          code: ['count each number, then rank the numbers by their counts'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'After counting, what should the second loop walk over?',
          answer: 'The entries of the map: one for each different number.',
          choices: [
            { text: 'The different numbers with their counts', why: 'Each number should be ranked once.', right: true },
            { text: 'The original list again', why: 'A number that appears four times would be ranked four times.' },
            { text: 'All values from $0$ to the largest', why: 'Most of those are not in the list.' }
          ],
          code: ['for each x in nums:', '  count x', 'for each (x, times) in freq:', '  note the pair'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You sort pairs, and pairs are compared by their first part. How should you write "$9$ was seen twice"?',
          answer: 'As `[2, 9]`, with the count first, so that sorting goes by count.',
          choices: [
            { text: '`[2, 9]`', why: 'The count comes first, so it decides the order.', right: true },
            { text: '`[9, 2]`', why: 'That would sort by the number itself.' },
            { text: '`[9, 9]`', why: 'The count is lost.' }
          ],
          code: ['for each x in nums:', '  freq[x] = freq[x] + 1', 'for each (x, times) in freq:', '  append [times, x] to pairs'],
          added: [1, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'After sorting by count, why is the number still needed in the pair?',
          answer: 'The answer is made of numbers. A bare count would not tell you which number it belongs to.',
          choices: [
            { text: 'Because the answer is the number, not its count', why: 'Sorting moves things around, so the number has to travel with its count.', right: true },
            { text: 'Because sorting needs two values', why: 'Sorting works on single values too.' },
            { text: 'To add the two together', why: 'Their sum means nothing here.' }
          ],
          code: ['freq = empty map', 'for each x in nums:', '  freq[x] = freq[x] + 1', 'pairs = empty list', 'for each (x, times) in freq:', '  append [times, x] to pairs', 'sort pairs'],
          added: [0, 3, 6]
        },
        {
          label: '5. The decision (condition)',
          question: '`sort` puts small counts first. Where are the winners now?',
          answer: 'At the end. Reverse the list, and they come first.',
          choices: [
            { text: 'At the end, so reverse the list', why: 'After that the largest counts are at the front.', right: true },
            { text: 'At the front already', why: 'The front holds the rarest numbers.' },
            { text: 'In the middle', why: 'Sorted order puts the largest at one end.' }
          ],
          code: ['freq = empty map', 'for each x in nums:', '  freq[x] = freq[x] + 1', 'pairs = empty list', 'for each (x, times) in freq:', '  append [times, x] to pairs', 'sort pairs', 'reverse pairs', 'answer = empty list', 'for i from 0 to k - 1:', '  append pairs[i][1] to answer'],
          added: [7, 8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'For which $k$ would `pairs[i]` go outside the list?',
          answer: 'When $k$ is larger than the number of different values. The task promises that this does not happen.',
          choices: [
            { text: 'When $k$ is more than the number of different values', why: 'There is one pair per different value.', right: true },
            { text: 'When $k$ is more than half of the list', why: 'A list of all different values allows any $k$ up to its length.' },
            { text: 'When $k = 1$', why: 'There is always at least one pair for a list that is not empty.' }
          ],
          code: ['freq = empty map', 'for each x in nums:', '  freq[x] = freq[x] + 1', 'pairs = empty list', 'for each (x, times) in freq:', '  append [times, x] to pairs', 'sort pairs', 'reverse pairs', 'answer = empty list', 'for i from 0 to k - 1:', '  append pairs[i][1] to answer', 'return answer'],
          added: [11]
        }
      ],
      generateSteps({ nums, k }) {
        const items = nums.map((val, id) => ({ id, val }));
        const freq = new Map();
        let pairs = [];
        const answer = [];
        const steps = [];
        const push = ({ hotPairs = [], key, ...o }) => {
          const keys = [...freq.keys()];
          steps.push({
            items: items.map((it) => ({ ...it })),
            trays: [
              { label: 'freq (number: count)', items: keys.map((x) => ({ id: `k${x}`, val: `${x}: ${freq.get(x)}` })), active: key === undefined ? [] : [keys.indexOf(key)] },
              { label: 'pairs (count, number)', items: pairs.map(([c, x]) => ({ id: `p${x}`, val: `${c}, ${x}` })), active: hotPairs },
              { label: 'answer', items: answer.map((val) => ({ id: `a${val}`, val })), active: [] }
            ],
            ...o
          });
        };
        push({ say: `Find the ${k} most frequent number${k === 1 ? '' : 's'}.`, vars: { n: nums.length, k }, pseudoLine: 0, cppLine: 6 });
        nums.forEach((x, i) => {
          freq.set(x, (freq.get(x) || 0) + 1);
          push({ key: x, say: `Count ${x}. It has been seen ${freq.get(x)} time${freq.get(x) === 1 ? '' : 's'}.`, vars: { x }, pseudoLine: 2, cppLine: 8, active: [i], pointers: { x: i } });
        });
        pairs = [...freq].map(([x, c]) => [c, x]);
        push({ say: 'Write each number as a pair, with its count first.', vars: { k }, pseudoLine: [4, 5], cppLine: [11, 12] });
        const top = [...pairs].sort((a, b) => b[0] - a[0] || b[1] - a[1]);
        const wrong = top[top.length - 1];
        if (top.length > 1 && top[0][0] !== wrong[0]) {
          push({
            say: 'Now sort the pairs. Sorting compares the first part of each pair.',
            ask: {
              q: `The pairs are ${pairs.map((p) => `[${p.join(', ')}]`).join(' ')}. After sorting and reversing, which one is first?`,
              choices: [
                { text: `[${top[0].join(', ')}]`, why: `${top[0][0]} is the largest count.`, right: true },
                { text: `[${wrong.join(', ')}]`, why: `${wrong[0]} is the smallest count, so it ends up last.` },
                { text: 'It cannot be known', why: 'The counts are all on the table, so the order is fixed.' }
              ]
            },
            vars: { k }, pseudoLine: 6, cppLine: 14
          });
        }
        pairs = top;
        push({ say: 'Sorted and reversed: the largest counts are at the front.', vars: { k }, pseudoLine: [6, 7], cppLine: [14, 15] });
        for (let i = 0; i < k; i++) {
          answer.push(pairs[i][1]);
          push({ hotPairs: [i], say: `Take ${pairs[i][1]}, which appears ${pairs[i][0]} time${pairs[i][0] === 1 ? '' : 's'}.`, vars: { i, k }, pseudoLine: 10, cppLine: 18 });
        }
        push({ say: `The answer is [${answer.join(', ')}].`, vars: { k }, pseudoLine: 11, cppLine: 20, found: nums.map((x, i) => (answer.includes(x) ? i : -1)).filter((i) => i >= 0), result: [...answer] });
        return steps;
      }
    },
    {
      id: 'buckets',
      name: 'Shelves numbered by count',
      wasteful: 'Sorting compares counts with each other, although a count is a small whole number that can serve as a position.',
      idea: 'Make shelves numbered $0$ to $n$. Put each number on the shelf of its count. Then walk from the highest shelf down and collect $k$ numbers.',
      hasCallStack: false,
      pseudo: [
        'freq = empty map',
        'for each x in nums:',
        '  freq[x] = freq[x] + 1',
        'shelf = array of size n + 1 filled with empty list',
        'for each (x, times) in freq:',
        '  append x to shelf[times]',
        'answer = empty list',
        'for times from n down to 1:',
        '  for each x in shelf[times]:',
        '    if length of answer < k:',
        '      append x to answer',
        'return answer'
      ],
      cpp: [
        '#include <vector>',
        '#include <unordered_map>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'vector<int> topK(const vector<int>& nums, int k) {',
        '    int n = static_cast<int>(nums.size());',
        '    unordered_map<int, int> freq;',
        '    for (int x : nums) {',
        '        freq[x]++;',
        '    }',
        '    vector<vector<int>> shelf(n + 1, vector<int>());',
        '    for (auto& [x, times] : freq) {',
        '        shelf[times].push_back(x);',
        '    }',
        '    vector<int> answer;',
        '    for (int times = n; times >= 1; --times) {',
        '        for (int x : shelf[times]) {',
        '            if (static_cast<int>(answer.size()) < k) {',
        '                answer.push_back(x);',
        '            }',
        '        }',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You have books with $1$ to $6$ stars and a shelf for each number of stars. How do you find the best books without comparing any two?',
          answer: 'Put each book on the shelf of its stars, then start reading at the top shelf.',
          choices: [
            { text: 'Shelve by stars, then read from the top shelf', why: 'The shelf number already is the order.', right: true },
            { text: 'Compare every book with every other', why: 'That is what the shelves save you from.' },
            { text: 'Take the books from the fullest shelf', why: 'A full shelf means many books with that number of stars, not better books.' }
          ],
          code: ['put each number on the shelf of its count, then read the shelves from the top'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which loops do you need after counting?',
          answer: 'One that puts numbers on shelves, and one that walks the shelves from high to low.',
          choices: [
            { text: 'Fill the shelves, then walk them from high to low', why: 'High shelves hold the frequent numbers.', right: true },
            { text: 'Fill the shelves, then walk them from low to high', why: 'You would collect the rarest numbers first.' },
            { text: 'Fill the shelves, then sort each one', why: 'All numbers on one shelf have the same count.' }
          ],
          code: ['for each x in nums:', '  count x', 'for each (x, times) in freq:', '  shelve x', 'for times from n down to 1:', '  collect the numbers on this shelf'],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The map says that $9$ was seen $2$ times. Where does $9$ go?',
          answer: 'On shelf $2$: `append 9 to shelf[2]`.',
          choices: [
            { text: 'On shelf $2$', why: 'The count is the shelf number.', right: true },
            { text: 'On shelf $9$', why: 'That would arrange the numbers by their own size.' },
            { text: 'On shelves $1$ and $2$', why: 'Each number belongs on one shelf only, or it would be collected twice.' }
          ],
          code: ['for each x in nums:', '  freq[x] = freq[x] + 1', 'for each (x, times) in freq:', '  append x to shelf[times]', 'for times from n down to 1:', '  collect the numbers on this shelf'],
          added: [1, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'The list has $n = 6$ numbers. How many shelves do you create so that `shelf[6]` exists?',
          answer: '$7$, numbered $0$ to $6$. All six numbers could be the same.',
          choices: [
            { text: '$n + 1 = 7$', why: 'Positions start at $0$, so shelf $6$ is the seventh.', right: true },
            { text: '$n = 6$', why: 'Then the last shelf is number $5$.' },
            { text: '$k$', why: '$k$ is how many answers you want, not how large a count can be.' }
          ],
          code: ['freq = empty map', 'for each x in nums:', '  freq[x] = freq[x] + 1', 'shelf = array of size n + 1 filled with empty list', 'for each (x, times) in freq:', '  append x to shelf[times]', 'answer = empty list', 'for times from n down to 1:', '  collect the numbers on this shelf'],
          added: [0, 3, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'You want $k = 2$ numbers and already have $2$. The next shelf holds one more. What do you do?',
          answer: 'Leave it. Only add a number while you have fewer than $k$.',
          choices: [
            { text: 'Leave it, you have enough', why: 'Everything on lower shelves is less frequent.', right: true },
            { text: 'Add it as well', why: 'The answer must have exactly $k$ numbers.' },
            { text: 'Swap it with the last one you took', why: 'The one you took is at least as frequent.' }
          ],
          code: ['freq = empty map', 'for each x in nums:', '  freq[x] = freq[x] + 1', 'shelf = array of size n + 1 filled with empty list', 'for each (x, times) in freq:', '  append x to shelf[times]', 'answer = empty list', 'for times from n down to 1:', '  for each x in shelf[times]:', '    if length of answer < k:', '      append x to answer'],
          added: [8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Most shelves are empty. What happens when the walk reaches one?',
          answer: 'The inner loop has nothing to do, and the walk goes on to the next shelf down.',
          choices: [
            { text: 'Nothing, the walk goes on', why: 'A loop over an empty list runs zero times.', right: true },
            { text: 'The walk must stop', why: 'Lower shelves can still hold numbers.' },
            { text: 'It needs its own `if`', why: 'The loop over the shelf already handles it.' }
          ],
          code: ['freq = empty map', 'for each x in nums:', '  freq[x] = freq[x] + 1', 'shelf = array of size n + 1 filled with empty list', 'for each (x, times) in freq:', '  append x to shelf[times]', 'answer = empty list', 'for times from n down to 1:', '  for each x in shelf[times]:', '    if length of answer < k:', '      append x to answer', 'return answer'],
          added: [11]
        }
      ],
      generateSteps({ nums, k }) {
        const n = nums.length;
        const items = nums.map((val, id) => ({ id, val }));
        const freq = new Map();
        const shelf = Array.from({ length: n + 1 }, () => []);
        const answer = [];
        const steps = [];
        let made = false;
        const push = ({ hot = -1, key, ...o }) => {
          const keys = [...freq.keys()];
          steps.push({
            items: items.map((it) => ({ ...it })),
            trays: [
              { label: 'freq (number: count)', items: keys.map((x) => ({ id: `k${x}`, val: `${x}: ${freq.get(x)}` })), active: key === undefined ? [] : [keys.indexOf(key)] },
              { label: `shelves 0 to ${n}`, items: made ? shelf.map((s, c) => ({ id: `s${c}`, val: `${c}: ${s.length ? s.join(' ') : '-'}` })) : [], active: hot >= 0 ? [hot] : [] },
              { label: 'answer', items: answer.map((val) => ({ id: `a${val}`, val })), active: [] }
            ],
            ...o
          });
        };
        push({ say: `Find the ${k} most frequent number${k === 1 ? '' : 's'}, without sorting.`, vars: { n, k }, pseudoLine: 0, cppLine: 7 });
        nums.forEach((x, i) => {
          freq.set(x, (freq.get(x) || 0) + 1);
          push({ key: x, say: `Count ${x}. It has been seen ${freq.get(x)} time${freq.get(x) === 1 ? '' : 's'}.`, vars: { x }, pseudoLine: 2, cppLine: 9, active: [i], pointers: { x: i } });
        });
        made = true;
        push({ say: `No count can be above ${n}, so make shelves 0 to ${n}.`, vars: { n }, pseudoLine: 3, cppLine: 11 });
        let asks = 0;
        for (const [x, times] of freq) {
          if (asks < 2 && x !== times) {
            asks++;
            push({
              key: x,
              say: `Next is the entry for ${x}.`,
              ask: {
                q: `The map says ${x}: ${times}. On which shelf does ${x} go?`,
                choices: [
                  { text: `Shelf ${times}`, why: `The shelf number is the count, and ${x} was seen ${times} time${times === 1 ? '' : 's'}.`, right: true },
                  { text: `Shelf ${x}`, why: 'The shelf is chosen by the count, not by the number itself.' },
                  { text: 'The next free shelf', why: 'Then the shelf number would say nothing about the count.' }
                ]
              },
              vars: { x }, pseudoLine: 4, cppLine: 12
            });
          }
          shelf[times].push(x);
          push({ key: x, hot: times, say: `${x} goes on shelf ${times}.`, vars: { x, times }, pseudoLine: 5, cppLine: 13 });
        }
        for (let times = n; times >= 1 && answer.length < k; times--) {
          if (!shelf[times].length) {
            push({ hot: times, say: `Shelf ${times} is empty. Go down.`, vars: { times, k }, pseudoLine: 7, cppLine: 16 });
            continue;
          }
          for (const x of shelf[times]) {
            if (answer.length < k) {
              answer.push(x);
              push({ hot: times, say: `Shelf ${times} holds ${x}. Take it.`, vars: { times, k }, pseudoLine: [9, 10], cppLine: [18, 19] });
            }
          }
        }
        push({ say: `There are ${k} number${k === 1 ? '' : 's'} now, so the lower shelves add nothing. The answer is [${answer.join(', ')}].`, vars: { k }, pseudoLine: 11, cppLine: 23, found: nums.map((x, i) => (answer.includes(x) ? i : -1)).filter((i) => i >= 0), result: [...answer] });
        return steps;
      }
    }
  ],
  slips: [
    'Putting the number first in the pair, which sorts by value and not by count.',
    'Making only $n$ shelves. A list of $n$ equal numbers needs shelf $n$.',
    'Walking the original list when ranking, so one number is taken several times.'
  ],
  quiz: [
    {
      q: 'The list is [1, 1, 2, 2, 2, 3] and $k = 1$. What is the answer?',
      choices: [
        { text: '[2]', why: '2 appears three times, more than any other.', right: true },
        { text: '[3]', why: '3 is the largest number, but it appears once.' },
        { text: '[1]', why: '1 appears only twice.' }
      ]
    },
    {
      q: 'All $8$ numbers of a list are the same. On which shelf does that number go?',
      choices: [
        { text: 'Shelf $8$', why: 'It was seen 8 times, which is why shelves go up to $n$.', right: true },
        { text: 'Shelf $1$', why: 'There is one different number, but its count is 8.' },
        { text: 'Shelf $7$', why: 'The count includes all 8 copies.' }
      ]
    },
    {
      q: 'Why does this shelf trick not work for sorting any list of numbers?',
      choices: [
        { text: 'Values can be huge, so there would be too many shelves', why: 'Counts never pass $n$, but a value can be a billion.', right: true },
        { text: 'A shelf can hold only one number', why: 'Each shelf is a list and can hold many.' },
        { text: 'Shelves are always slower than comparing', why: 'For small whole numbers they are faster.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$ average',
    timeExplain: 'Counting takes $n$ quick updates, and there are $n$ shelves to walk past. Sorting the counts takes $O(d \\log d)$ more, where $d$ is how many different numbers there are.',
    space: '$O(n)$',
    spaceExplain: 'The map and the shelves together hold about $n$ entries.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/top-k-frequent-elements',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/heaps-and-priority-queues/top-k-frequent-elements'
  }
};
