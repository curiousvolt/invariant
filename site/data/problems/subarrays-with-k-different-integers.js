const tiles = (list) => list.map((val, id) => ({ id, val }));

// One labelled row under the stage.
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'subarrays-with-k-different-integers',
  topic: 'sliding-window',
  title: 'Subarrays with K Different Integers',
  summary: 'Count the pieces of a list, numbers side by side, that contain exactly $k$ different numbers.',
  defaultInput: { nums: [1, 2, 1, 2, 3], k: 2 },
  extraInputs: [{ nums: [5], k: 1 }, { nums: [1, 1, 1], k: 1 }, { nums: [1, 2], k: 3 }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 2);
    return { nums: Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 4)), k: 1 + Math.floor(Math.random() * 3) };
  },
  expected({ nums, k }) {
    let total = 0;
    for (let i = 0; i < nums.length; i++) for (let j = i; j < nums.length; j++) if (new Set(nums.slice(i, j + 1)).size === k) total++;
    return total;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  auto ref = [](const vector<int>& a, int k) {',
    '    int t = 0, n = a.size();',
    '    for (int i = 0; i < n; ++i) { set<int> s; for (int j = i; j < n; ++j) { s.insert(a[j]); if ((int)s.size() == k) ++t; } }',
    '    return t;',
    '  };',
    '  vector<pair<vector<int>, int>> fixed = {{{1, 2, 1, 2, 3}, 2}, {{1, 2, 1, 3, 4}, 3}, {{1}, 1}, {{1}, 2}, {{2, 2, 2, 2}, 1}};',
    '  for (auto& f : fixed) if (countExactly(f.first, f.second) != ref(f.first, f.second)) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<int> a(1 + rand() % 25);',
    '    for (int& x : a) x = 1 + rand() % 7;',
    '    int k = 1 + rand() % 7;',
    '    if (countExactly(a, k) != ref(a, k)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: '"Exactly three" is the difference between "at most three" and "at most two". Two easy counts replace one hard one.',
    uses: [
      { title: 'Mixed shelves', detail: 'In how many runs of books do exactly three different authors appear?' },
      { title: 'Watching a road', detail: 'Count the time spans in which exactly two different cars passed a gate.' }
    ]
  },
  story: {
    title: 'Why "exactly" is stubborn',
    text: 'Take a piece with exactly two different numbers. Make it longer, and it may get a third. Make it shorter, and it may drop to one. Both directions can spoil it, so a window has no clear border to stick to. With "at most two", shorter is always fine. That one-sided rule is what a window needs.'
  },
  guessFirst: {
    question: 'The list is [1, 2, 1] and $k$ is $2$. How many pieces have exactly two different numbers?',
    choices: ['$2$', '$3$', '$6$'],
    correctIndex: 1,
    explanation: '`1 2`, `2 1` and `1 2 1`. The three single numbers have only one kind each.'
  },
  onlyOneNote: 'Counting for every start takes about $n^2$ steps. "Count Number of Nice Subarrays" shows a second way with earlier totals, but that one does not work here: whether a number is new depends on where the piece begins.',
  approaches: [
    {
      id: 'two-counts',
      name: 'At most k, minus at most k - 1',
      wasteful: null,
      idea: 'A window easily counts all pieces with at most a given number of kinds. Do it for $k$ and for $k - 1$ and subtract.',
      hasCallStack: false,
      pseudo: [
        'procedure atMost(nums, limit):',
        '  count = empty map',
        '  kinds = 0',
        '  left = 0',
        '  pieces = 0',
        '  for right from 0 to length of nums - 1:',
        '    x = nums[right]',
        '    count[x] = count[x] + 1',
        '    if count[x] == 1:',
        '      kinds = kinds + 1',
        '    while kinds > limit:',
        '      old = nums[left]',
        '      count[old] = count[old] - 1',
        '      if count[old] == 0:',
        '        kinds = kinds - 1',
        '      left = left + 1',
        '    pieces = pieces + right - left + 1',
        '  return pieces',
        'procedure countExactly(nums, k):',
        '  return atMost(nums, k) - atMost(nums, k - 1)'
      ],
      cpp: [
        '#include <vector>',
        '#include <unordered_map>',
        'using namespace std;',
        '',
        'int atMost(const vector<int>& nums, int limit) {',
        '    unordered_map<int, int> count;',
        '    int kinds = 0;',
        '    int left = 0;',
        '    int pieces = 0;',
        '    for (int right = 0; right < (int)nums.size(); right++) {',
        '        int x = nums[right];',
        '        count[x]++;',
        '        if (count[x] == 1) {',
        '            kinds++;',
        '        }',
        '        while (kinds > limit) {',
        '            int old = nums[left];',
        '            count[old]--;',
        '            if (count[old] == 0) {',
        '                kinds--;',
        '            }',
        '            left++;',
        '        }',
        '        pieces += right - left + 1;',
        '    }',
        '    return pieces;',
        '}',
        '',
        'int countExactly(const vector<int>& nums, int k) {',
        '    return atMost(nums, k) - atMost(nums, k - 1);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which question about kinds can a sliding window answer easily?',
          answer: '"At most so many?" If a piece is fine, all shorter pieces inside it are fine too.',
          choices: [
            { text: '"At most $k$ kinds?"', why: 'Shrinking never adds a kind, so there is one clear border.', right: true },
            { text: '"Exactly $k$ kinds?"', why: 'Shrinking may lose a kind and growing may add one.' },
            { text: '"At least $k$ kinds?"', why: 'That works too, but it does not lead to "exactly" in fewer steps.' }
          ],
          code: ['exactly k = (at most k) - (at most k - 1)'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats inside one count?',
          answer: 'Take in a number, drop on the left while there are too many kinds, add the pieces that end here.',
          choices: [
            { text: 'Take in, drop, add', why: 'After dropping, the window is the longest allowed piece with this end.', right: true },
            { text: 'Take in, compare with $k$, add one', why: 'That would count only one piece per end.' },
            { text: 'Drop everything and start again', why: 'Most of the window can stay.' }
          ],
          code: ['for right from left to right:', '  take in nums[right]', '  drop on the left while there are too many kinds', '  add the pieces that end here'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The window is `2 1 2` and has at most $2$ kinds. How many allowed pieces end at the last $2$?',
          answer: '$3$: `2 1 2`, `1 2` and `2`.',
          choices: [
            { text: '$3$, one for each start in the window', why: 'Shorter pieces cannot have more kinds.', right: true },
            { text: '$1$', why: 'The two shorter ones are allowed as well.' },
            { text: '$2$', why: 'That is the number of kinds.' }
          ],
          code: ['for right from left to right:', '  take in nums[right]', '  drop on the left while there are too many kinds', '  pieces = pieces + right - left + 1'],
          added: [3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How does the window notice that a kind has left?',
          answer: 'It counts how often each number is inside. A count that falls to $0$ takes one kind away.',
          choices: [
            { text: 'Through the count of each number', why: 'The number may still be further right in the window.', right: true },
            { text: 'It compares the number with its right neighbour', why: 'The same number may stand further away.' },
            { text: 'By the length of the window', why: 'Length and kinds are different things.' }
          ],
          code: ['procedure atMost(nums, limit):', '  count = empty map', '  kinds = 0', '  left = 0', '  pieces = 0', '  for right from 0 to length of nums - 1:', '    x = nums[right]', '    count[x] = count[x] + 1', '    if count[x] == 1:', '      kinds = kinds + 1', '  drop on the left while there are too many kinds', '    pieces = pieces + right - left + 1', '  return pieces'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12]
        },
        {
          label: '5. The decision (condition)',
          question: 'A piece has exactly $k - 1$ kinds. Is it in the final result?',
          answer: 'It is counted once in both counts, so it cancels out.',
          choices: [
            { text: 'It cancels out', why: 'It is "at most $k$" and also "at most $k - 1$".', right: true },
            { text: 'It is counted once', why: 'Then the result would be too large.' },
            { text: 'It is counted with a minus', why: 'It is also in the first count, with a plus.' }
          ],
          code: ['procedure atMost(nums, limit):', '  count = empty map', '  kinds = 0', '  left = 0', '  pieces = 0', '  for right from 0 to length of nums - 1:', '    x = nums[right]', '    count[x] = count[x] + 1', '    if count[x] == 1:', '      kinds = kinds + 1', '    while kinds > limit:', '      old = nums[left]', '      count[old] = count[old] - 1', '      if count[old] == 0:', '        kinds = kinds - 1', '      left = left + 1', '    pieces = pieces + right - left + 1', '  return pieces', 'procedure countExactly(nums, k):', '  return atMost(nums, k) - atMost(nums, k - 1)'],
          added: [10, 11, 12, 13, 14, 15, 18, 19]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: '$k$ is $1$. What does `atMost(nums, 0)` give?',
          answer: '$0$. Each number that comes in must leave at once, so the window is always empty.',
          choices: [
            { text: '$0$', why: 'Every piece has at least one kind.', right: true },
            { text: 'The number of single numbers', why: 'Each of them already is one kind.' },
            { text: 'An error', why: 'The window is empty, and `right - left + 1` is $0$.' }
          ],
          code: ['procedure atMost(nums, limit):', '  count = empty map', '  kinds = 0', '  left = 0', '  pieces = 0', '  for right from 0 to length of nums - 1:', '    x = nums[right]', '    count[x] = count[x] + 1', '    if count[x] == 1:', '      kinds = kinds + 1', '    while kinds > limit:', '      old = nums[left]', '      count[old] = count[old] - 1', '      if count[old] == 0:', '        kinds = kinds - 1', '      left = left + 1', '    pieces = pieces + right - left + 1', '  return pieces', 'procedure countExactly(nums, k):', '  return atMost(nums, k) - atMost(nums, k - 1)'],
          added: [10, 19]
        }
      ],
      generateSteps({ nums, k }) {
        const steps = [];
        let asks = 0;
        let first = null;
        const run = (limit) => {
          const count = new Map();
          let left = 0;
          let pieces = 0;
          const push = (right, o) => steps.push({
            items: tiles(nums), ...(right >= left ? { range: [left, right] } : {}), trays: [tray('in the window', [...count].map(([x, c]) => `${x}: ${c}x`))],
            vars: { limit, kinds: count.size, pieces, ...(first === null ? {} : { [`at most ${k}`]: first }) }, ...o
          });
          push(-1, { say: `Count the pieces with at most ${limit} different ${limit === 1 ? 'number' : 'numbers'}.`, pseudoLine: [1, 2, 3, 4], cppLine: [5, 6, 7, 8] });
          nums.forEach((x, right) => {
            count.set(x, (count.get(x) || 0) + 1);
            if (count.size > limit) {
              push(right, { say: `Take in ${x}. That makes ${count.size} kinds, one too many.`, active: [right], pseudoLine: [6, 7, 8, 9], cppLine: [10, 11, 12, 13] });
              const from = left;
              while (count.size > limit) {
                const old = nums[left++];
                count.set(old, count.get(old) - 1);
                if (!count.get(old)) count.delete(old);
              }
              push(right, { say: `Drop ${nums.slice(from, left).join(', ')} on the left. ${count.size} ${count.size === 1 ? 'kind is' : 'kinds are'} left.`, pseudoLine: [10, 11, 12, 13, 14, 15], cppLine: [15, 16, 17, 18, 19, 21] });
            }
            const w = right - left + 1;
            if (asks < 3 && right > 0 && (first !== null || asks < 2)) {
              asks++;
              push(right, {
                say: w ? `The window holds ${nums.slice(left, right + 1).join(', ')}.` : 'The window is empty.', active: [right], pseudoLine: 16, cppLine: 23,
                ask: ask(`The window is ${w ? nums.slice(left, right + 1).join(', ') : 'empty'}. How many allowed pieces end at position ${right}?`,
                  [`${w}`, w ? 'One for each start inside the window.' : 'Even a single number is one kind too many.', true], [`${right + 1}`, 'Earlier starts give too many kinds.'], [`${count.size}`, 'That is the number of kinds.'], [`${w + 1}`, 'Count the numbers in the window.'], [`${w + 2}`, 'Count the numbers in the window.'])
              });
            }
            pieces += w;
            push(right, { say: `Add ${w} for the end at position ${right}. Together ${pieces}.`, active: [right], pseudoLine: 16, cppLine: 23 });
          });
          push(-1, { say: `${pieces} ${pieces === 1 ? 'piece has' : 'pieces have'} at most ${limit} different ${limit === 1 ? 'number' : 'numbers'}.`, pseudoLine: 17, cppLine: 25 });
          return pieces;
        };
        first = run(k);
        const less = run(k - 1);
        steps.push({ items: tiles(nums), vars: { [`at most ${k}`]: first, [`at most ${k - 1}`]: less }, say: `${first} - ${less} = ${first - less}. That many pieces have exactly ${k} different ${k === 1 ? 'number' : 'numbers'}.`, pseudoLine: 19, cppLine: 29, result: first - less });
        return steps;
      }
    }
  ],
  slips: [
    'Adding $1$ instead of the length of the window for each end.',
    'Using the size of the map as the number of kinds while numbers with count $0$ are still in it.',
    'Trying to count "exactly $k$" with one window and one left end.'
  ],
  quiz: [
    {
      q: 'The list is [1, 2, 3] and $k = 2$. How many pieces are there?',
      choices: [
        { text: '$2$', why: '1 2 and 2 3.', right: true },
        { text: '$3$', why: 'The whole list has three kinds.' },
        { text: '$5$', why: 'That counts the single numbers as well.' }
      ]
    },
    {
      q: '$k$ is larger than the number of different numbers in the list. What is the answer?',
      choices: [
        { text: '$0$', why: 'Both counts include every piece, so the difference is 0.', right: true },
        { text: 'All pieces', why: 'None of them has that many kinds.' },
        { text: '$1$', why: 'Even the whole list has too few kinds.' }
      ]
    },
    {
      q: 'A list has $4$ numbers. How many pieces does it have in all?',
      choices: [
        { text: '$10$', why: '4 + 3 + 2 + 1.', right: true },
        { text: '$16$', why: 'Pairs of start and end count only if the start is not behind the end.' },
        { text: '$4$', why: 'That is the number of single ones.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Two passes over the $n$ numbers. In each, a number enters and leaves at most once.',
    space: '$O(d)$',
    spaceExplain: 'One count for each of the $d$ different numbers in the list.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/subarrays-with-k-different-integers',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/subarrays-with-k-different-integers'
  }
};
