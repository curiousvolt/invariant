export default {
  slug: 'count-subarrays-with-given-sum',
  topic: 'hashing',
  title: 'Count subarrays with given sum',
  summary: 'Count how many unbroken stretches of a list add up to exactly $k$. Numbers may be negative, and stretches may overlap.',
  defaultInput: { nums: [3, 1, 2, 4, -4, 3], k: 6 },
  extraInputs: [{ nums: [0, 0, 0], k: 0 }, { nums: [1, 1, 1], k: 2 }, { nums: [5], k: 4 }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 2);
    const nums = Array.from({ length: n }, () => Math.floor(Math.random() * 8) - 3);
    const l = Math.floor(Math.random() * n);
    const r = l + Math.floor(Math.random() * (n - l));
    return { nums, k: Math.random() < 0.85 ? nums.slice(l, r + 1).reduce((a, b) => a + b, 0) : 30 };
  },
  expected({ nums, k }) {
    let count = 0;
    for (let i = 0; i < nums.length; i++) {
      for (let j = i + 1; j <= nums.length; j++) {
        if (nums.slice(i, j).reduce((a, b) => a + b, 0) === k) count++;
      }
    }
    return count;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a, int k) {',
    '    long long c = 0; int n = a.size();',
    '    for (int i = 0; i < n; ++i) { long long s = 0; for (int j = i; j < n; ++j) { s += a[j]; c += s == k; } }',
    '    return c;',
    '  };',
    '  vector<pair<vector<int>, int>> fixed = {{{}, 0}, {{0}, 0}, {{0, 0, 0}, 0}, {{1, 1, 1}, 2}, {{4}, 4}, {{4}, 5}, {{1, -1, 1, -1}, 0}, {{-3, -3}, -3}};',
    '  for (auto& f : fixed) if (countWithSum(f.first, f.second) != ref(f.first, f.second)) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a(rand() % 30);',
    '    for (int& x : a) x = rand() % 9 - 4;',
    '    int k = rand() % 13 - 6;',
    '    if (countWithSum(a, k) != ref(a, k)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'To count stretches, do not look for them. Count how many earlier totals would complete one.',
    uses: [
      { title: 'Matching a bill', detail: 'How many runs of neighbouring entries in an account add up to exactly the amount you are looking for?' },
      { title: 'Counting instead of listing', detail: 'A list of $1{,}000$ zeros has $500{,}500$ stretches with sum $0$. The count comes out in $1{,}000$ steps, without visiting them one by one.' }
    ]
  },
  story: {
    title: 'Many partners at once',
    text: 'In "Two Sum" a number looks for one partner. Here a running total looks for all its partners. If the total you need was seen $3$ times, then $3$ different stretches end at this very position, one for each place where you could cut. So the map stores a tally and not a position.'
  },
  guessFirst: {
    question: 'The list is $[0, 0, 0]$ and $k = 0$. How many stretches add up to $0$?',
    choices: ['$3$', '$1$', '$6$'],
    correctIndex: 2,
    explanation: 'Three stretches of one number, two of two numbers and one of three: $3 + 2 + 1 = 6$. Stretches in different places count separately, even if they look the same.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'all-stretches',
      name: 'Try every stretch',
      wasteful: null,
      idea: 'For every start, extend the stretch one number at a time and add $1$ to the count whenever its sum is $k$.',
      hasCallStack: false,
      pseudo: [
        'count = 0',
        'for i from 0 to n - 1:',
        '  sum = 0',
        '  for j from i to n - 1:',
        '    sum = sum + nums[j]',
        '    if sum == k:',
        '      count = count + 1',
        'return count'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'long long countWithSum(const vector<int>& nums, int k) {',
        '    int n = static_cast<int>(nums.size());',
        '    long long count = 0;',
        '    for (int i = 0; i < n; ++i) {',
        '        long long sum = 0;',
        '        for (int j = i; j < n; ++j) {',
        '            sum += nums[j];',
        '            if (sum == k) {',
        '                count++;',
        '            }',
        '        }',
        '    }',
        '    return count;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can you be sure to count every stretch exactly once?',
          answer: 'Go through all starts, and for each start through all ends. Every stretch has one start and one end.',
          choices: [
            { text: 'Go through each start with each end from there on', why: 'One start and one end name exactly one stretch.', right: true },
            { text: 'Go through each start and stop at the first match', why: 'A start can have several matching ends.' },
            { text: 'Go through all pairs of numbers', why: 'Stretches can be longer than two numbers.' }
          ],
          code: ['try every start with every end and count the sums that equal k'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'A list has $4$ numbers. How many stretches do the two loops visit?',
          answer: '$4 + 3 + 2 + 1 = 10$.',
          choices: [
            { text: '$10$', why: 'The first start has four ends, the next one three, and so on.', right: true },
            { text: '$16$', why: 'That would also count ends that lie before the start.' },
            { text: '$4$', why: 'Those are only the stretches of one number.' }
          ],
          code: ['for i from 0 to n - 1:', '  for j from i to n - 1:', '    check the stretch from i to j'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The end moves one step to the right. What is the cheapest way to get the new sum?',
          answer: 'Add the one new number to the sum you already have.',
          choices: [
            { text: 'Add only the new number', why: 'The rest of the stretch has not changed.', right: true },
            { text: 'Add up the whole stretch again', why: 'That needs a third loop.' },
            { text: 'Double the old sum', why: 'The new number can be anything.' }
          ],
          code: ['for i from 0 to n - 1:', '  for j from i to n - 1:', '    sum = sum + nums[j]', '    compare sum with k'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which of `sum` and `count` goes back to $0$ at a new start?',
          answer: 'Only `sum`. The count belongs to the whole list.',
          choices: [
            { text: 'Only `sum`', why: 'A new start means a new, empty stretch, but old finds still count.', right: true },
            { text: 'Only `count`', why: 'You would lose everything found so far.' },
            { text: 'Both', why: 'Then the answer would cover only the last start.' }
          ],
          code: ['count = 0', 'for i from 0 to n - 1:', '  sum = 0', '  for j from i to n - 1:', '    sum = sum + nums[j]', '    compare sum with k'],
          added: [0, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'The sum has hit $k$. The next number is $0$. How many stretches from this start have you found after it?',
          answer: 'Two. Adding $0$ keeps the sum at $k$, and the longer stretch counts as well.',
          choices: [
            { text: 'Two', why: 'Both the shorter and the longer stretch add up to $k$.', right: true },
            { text: 'One, because the sum is the same', why: 'They have different ends, so they are different stretches.' },
            { text: 'One, because you stop at a match', why: 'You must go on, or matches get lost.' }
          ],
          code: ['count = 0', 'for i from 0 to n - 1:', '  sum = 0', '  for j from i to n - 1:', '    sum = sum + nums[j]', '    if sum == k:', '      count = count + 1'],
          added: [5, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list is empty and $k = 0$. What is the answer?',
          answer: '$0$. A stretch needs at least one number, and the loops never run.',
          choices: [
            { text: '$0$', why: 'There is no stretch to count.', right: true },
            { text: '$1$', why: 'The empty stretch is not counted in this task.' },
            { text: 'An error', why: 'Loops over an empty list just do nothing.' }
          ],
          code: ['count = 0', 'for i from 0 to n - 1:', '  sum = 0', '  for j from i to n - 1:', '    sum = sum + nums[j]', '    if sum == k:', '      count = count + 1', 'return count'],
          added: [7]
        }
      ],
      generateSteps({ nums, k }) {
        const items = nums.map((val, id) => ({ id, val }));
        const n = nums.length;
        const steps = [];
        const push = (o) => steps.push({ items: items.map((it) => ({ ...it })), ...o });
        let count = 0;
        let asks = 0;
        push({ say: `Count the stretches that add up to ${k}.`, vars: { n, k, count }, pseudoLine: 0, cppLine: 5 });
        for (let i = 0; i < n; i++) {
          let sum = 0;
          for (let j = i; j < n; j++) {
            const before = sum;
            sum += nums[j];
            const hit = sum === k;
            if (asks < 3 && ((asks === 0 && j === i + 1) || (asks > 0 && hit))) {
              asks++;
              push({
                say: `The stretch started at position ${i} and its sum is ${before}. The next number is ${nums[j]}.`,
                ask: {
                  q: `The sum is ${before} and the next number is ${nums[j]}. You want ${k}, and the count is ${count}. What is the count after this number?`,
                  choices: [
                    { text: `${count + 1}`, why: hit ? `${before} + (${nums[j]}) = ${k}, so one more stretch is found.` : `The sum becomes ${sum}, not ${k}.`, right: hit },
                    { text: `${count}`, why: hit ? 'This stretch matches, so the count must go up.' : `The sum becomes ${sum}, so nothing is added.`, right: !hit },
                    { text: '0', why: 'The count never goes back.' }
                  ].filter((c, at) => at < 2 || count > 0).concat(count > 0 ? [] : [{ text: '2', why: 'One stretch is checked at a time, so the count moves by at most 1.' }])
                },
                vars: { i, j, count }, pseudoLine: 3, cppLine: 8, active: [j], range: [i, j], pointers: { i, j }
              });
            }
            if (hit) count++;
            push({
              say: hit ? `Positions ${i} to ${j} add up to ${k}. The count is now ${count}.` : `Positions ${i} to ${j} add up to ${sum}.`,
              vars: { i, j, sum, count }, pseudoLine: hit ? [4, 5, 6] : [4, 5], cppLine: hit ? [9, 10, 11] : [9, 10], active: [j], range: [i, j], found: hit ? Array.from({ length: j - i + 1 }, (_, t) => i + t) : [], pointers: { i, j }
            });
          }
        }
        push({ say: `${count} stretch${count === 1 ? ' adds' : 'es add'} up to ${k}.`, vars: { k, count }, pseudoLine: 7, cppLine: 15, result: count });
        return steps;
      }
    },
    {
      id: 'prefix-tally',
      name: 'Tally of running totals',
      wasteful: 'For every end, all the starts are tried one by one, although a tally of earlier totals can say at once how many of them fit.',
      idea: 'Keep a running `total` and a tally of how often each total has appeared. At each number, every earlier total equal to `total - k` gives one stretch.',
      hasCallStack: false,
      pseudo: [
        'seen = empty map',
        'seen[0] = 1',
        'total = 0',
        'count = 0',
        'for i from 0 to n - 1:',
        '  total = total + nums[i]',
        '  need = total - k',
        '  if need is in seen:',
        '    count = count + seen[need]',
        '  seen[total] = seen[total] + 1',
        'return count'
      ],
      cpp: [
        '#include <vector>',
        '#include <unordered_map>',
        'using namespace std;',
        '',
        'long long countWithSum(const vector<int>& nums, int k) {',
        '    unordered_map<long long, int> seen;',
        '    seen[0] = 1;',
        '    long long total = 0;',
        '    long long count = 0;',
        '    int n = static_cast<int>(nums.size());',
        '    for (int i = 0; i < n; ++i) {',
        '        total += nums[i];',
        '        long long need = total - k;',
        '        if (seen.count(need)) {',
        '            count += seen[need];',
        '        }',
        '        seen[total]++;',
        '    }',
        '    return count;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'A stretch ending here has sum $k$. What does that say about the total just before the stretch began?',
          answer: 'It is exactly $k$ less than the total now.',
          choices: [
            { text: 'It is $k$ less than the total now', why: 'The stretch itself added $k$.', right: true },
            { text: 'It equals $k$', why: 'That is only so if the total now is $2k$.' },
            { text: 'It is $0$', why: 'That is only so if the stretch starts at the beginning.' }
          ],
          code: ['at each number, count the earlier totals that are exactly k smaller'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'One walk is enough. Which stretches are counted at position $i$?',
          answer: 'Exactly those that end at $i$. Each stretch has one end, so it is counted once.',
          choices: [
            { text: 'Those that end at $i$', why: 'Going over all ends covers every stretch once.', right: true },
            { text: 'Those that start at $i$', why: 'Their numbers have not been seen yet.' },
            { text: 'Those that contain $i$', why: 'Then a long stretch would be counted many times.' }
          ],
          code: ['for i from 0 to n - 1:', '  total = total + nums[i]', '  count the stretches that end at i'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The total is $10$, $k = 6$, and a total of $4$ was seen twice before. By how much does the count grow?',
          answer: 'By $2$: one stretch for each place where the total was $4$.',
          choices: [
            { text: 'By $2$', why: 'Each earlier $4$ is a different place to cut.', right: true },
            { text: 'By $1$', why: 'Two cuts give two different stretches.' },
            { text: 'By $4$', why: '$4$ is the total you look for, not how often it was seen.' }
          ],
          code: ['for i from 0 to n - 1:', '  total = total + nums[i]', '  need = total - k', '  count = count + (how often need was seen)', '  note this total'],
          added: [2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'For the longest stretch you stored the first position of each total. What do you store now?',
          answer: 'How many times each total has appeared.',
          choices: [
            { text: 'A tally for each total', why: 'You need to know how many places there are, not where they are.', right: true },
            { text: 'The first position again', why: 'It would count only one stretch per end.' },
            { text: 'The last position', why: 'That also points to only one of them.' }
          ],
          code: ['seen = empty map', 'total = 0', 'count = 0', 'for i from 0 to n - 1:', '  total = total + nums[i]', '  need = total - k', '  if need is in seen:', '    count = count + seen[need]', '  seen[total] = seen[total] + 1'],
          added: [0, 1, 2, 6, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'With $k = 0$ you look for the current total itself. Do you add it to the tally before or after looking?',
          answer: 'After. Otherwise it finds itself, which would be a stretch with no numbers in it.',
          choices: [
            { text: 'After looking', why: 'Only totals from before this position are real cuts.', right: true },
            { text: 'Before looking', why: 'With $k = 0$ every position would count one stretch too many.' },
            { text: 'The order does not matter', why: 'It does as soon as $k$ is $0$.' }
          ],
          code: ['seen = empty map', 'total = 0', 'count = 0', 'for i from 0 to n - 1:', '  total = total + nums[i]', '  need = total - k', '  if need is in seen:', '    count = count + seen[need]', '  seen[total] = seen[total] + 1'],
          added: [8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list is $[6]$ and $k = 6$. The total is $6$, and you look for $0$. What must the tally hold at the start?',
          answer: '`seen[0] = 1`: the total before the first number is $0$, and that is one possible cut.',
          choices: [
            { text: 'Total $0$, seen once', why: 'It stands for "cut nothing off".', right: true },
            { text: 'Nothing at all', why: 'Then every stretch from the start of the list is missed.' },
            { text: 'Total $k$, seen once', why: 'Nothing has been added yet, so the only total so far is $0$.' }
          ],
          code: ['seen = empty map', 'seen[0] = 1', 'total = 0', 'count = 0', 'for i from 0 to n - 1:', '  total = total + nums[i]', '  need = total - k', '  if need is in seen:', '    count = count + seen[need]', '  seen[total] = seen[total] + 1', 'return count'],
          added: [1, 10]
        }
      ],
      generateSteps({ nums, k }) {
        const items = nums.map((val, id) => ({ id, val }));
        const seen = new Map([[0, 1]]);
        const steps = [];
        const push = ({ key, ...o }) => {
          const keys = [...seen.keys()];
          steps.push({
            items: items.map((it) => ({ ...it })),
            trays: [{ label: 'seen (total: times)', items: keys.map((t) => ({ id: `t${t}`, val: `${t}: ${seen.get(t)}` })), active: key !== undefined && seen.has(key) ? [keys.indexOf(key)] : [] }],
            ...o
          });
        };
        let total = 0;
        let count = 0;
        let asks = 0;
        push({ key: 0, say: 'Before the list begins the total is 0. It has been seen once.', vars: { k, total, count }, pseudoLine: [0, 1, 2, 3], cppLine: [5, 6, 7, 8] });
        nums.forEach((x, i) => {
          total += x;
          const need = total - k;
          const more = seen.get(need) || 0;
          if (asks < 3 && (more > 0 || i === 1)) {
            asks++;
            const wrong = more === 1 ? 2 : 1;
            push({
              say: `Add ${x}. The total is now ${total}.`,
              ask: {
                q: `The total is ${total} and k is ${k}, so you look for ${total} - (${k}) = ${need} in the map. How many stretches with sum ${k} end at position ${i}?`,
                choices: [
                  { text: `${more}`, why: more ? `${need} was seen ${more} time${more === 1 ? '' : 's'}, and each one is a place to cut.` : `${need} was never a total, so there is no place to cut.`, right: true },
                  { text: `${wrong}`, why: `Read the entry for ${need}: ${more ? `it was seen ${more} time${more === 1 ? '' : 's'}` : 'there is none'}.` },
                  { text: 'It cannot be known yet', why: 'All the numbers of such a stretch are already behind you.' }
                ]
              },
              vars: { i, total, count }, pseudoLine: [5, 6], cppLine: [11, 12], active: [i], pointers: { i }
            });
          }
          count += more;
          push({ key: need, say: more ? `${need} was seen ${more} time${more === 1 ? '' : 's'}, so ${more} stretch${more === 1 ? ' ends' : 'es end'} here. The count is ${count}.` : `The total is ${total}. You need an earlier ${need}, and there is none.`, vars: { i, total, need, count }, pseudoLine: more ? [6, 7, 8] : [6, 7], cppLine: more ? [12, 13, 14] : [12, 13], active: [i], pointers: { i } });
          seen.set(total, (seen.get(total) || 0) + 1);
          push({ key: total, say: `Note the total ${total}. It has now been seen ${seen.get(total)} time${seen.get(total) === 1 ? '' : 's'}.`, vars: { i, total, count }, pseudoLine: 9, cppLine: 16, active: [i], pointers: { i } });
        });
        push({ say: `${count} stretch${count === 1 ? ' adds' : 'es add'} up to ${k}.`, vars: { k, count }, pseudoLine: 10, cppLine: 18, result: count });
        return steps;
      }
    }
  ],
  slips: [
    'Starting with an empty tally and missing every stretch from position $0$.',
    'Adding $1$ for a match and not the whole tally `seen[need]`.',
    'Adding the current total to the tally before looking, which is wrong for $k = 0$.'
  ],
  quiz: [
    {
      q: 'The list is [1, 1, 1] and $k = 2$. How many stretches are there?',
      choices: [
        { text: '$2$', why: 'Positions 0 to 1, and positions 1 to 2. They overlap, and both count.', right: true },
        { text: '$1$', why: 'Overlapping stretches are allowed.' },
        { text: '$3$', why: 'Positions 0 and 2 are not neighbours.' }
      ]
    },
    {
      q: 'You change the task to "how many stretches have a sum divisible by $3$". What do you tally?',
      choices: [
        { text: 'The remainder of each total after dividing by $3$', why: 'If two totals leave the same remainder, their difference is divisible by 3.', right: true },
        { text: 'The totals that are divisible by $3$', why: 'Totals 4 and 10 are not, yet their difference 6 is.' },
        { text: 'The numbers that are divisible by $3$', why: '1 and 2 are not, but together they make 3.' }
      ]
    },
    {
      q: 'All numbers are positive. Could one total be seen twice?',
      choices: [
        { text: 'Never, because the total grows at every step', why: 'So each tally is 0 or 1, and at most one stretch ends at each position.', right: true },
        { text: 'Only if a number appears twice', why: 'Adding the same positive number again still makes the total larger.' },
        { text: 'It happens at every step', why: 'A positive number always changes the total.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$ average',
    timeExplain: 'One walk with two quick map operations per number. Trying every stretch takes $O(n^2)$.',
    space: '$O(n)$',
    spaceExplain: 'The tally holds up to $n + 1$ different totals.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/count-subarrays-with-given-sum',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/count-subarrays-with-given-sum'
  }
};
