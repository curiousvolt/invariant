// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'find-the-smallest-divisor',
  topic: 'binary-search',
  title: 'Find the smallest divisor',
  summary: 'Divide every number in the list by the same divisor, round each result up, and add them. Find the smallest whole divisor for which the sum is not above a given limit.',
  defaultInput: { nums: [4, 7, 9, 12], limit: 9 },
  extraInputs: [{ nums: [5], limit: 1 }, { nums: [2, 2], limit: 4 }, { nums: [8, 4, 2, 3], limit: 10 }],
  makeInput() {
    const n = 3 + Math.floor(Math.random() * 3);
    return { nums: Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 13)), limit: n + Math.floor(Math.random() * (n + 5)) };
  },
  expected({ nums, limit }) {
    let d = 1;
    while (nums.reduce((t, x) => t + Math.ceil(x / d), 0) > limit) d++;
    return d;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a, int lim) { for (int d = 1;; ++d) { long long t = 0; for (int x : a) t += x / d + (x % d != 0); if (t <= lim) return d; } };',
    '  vector<pair<vector<int>, int>> fixed = {{{1, 2, 3, 4, 5}, 8}, {{8, 4, 2, 3}, 10}, {{44, 22, 33, 11, 1}, 5}, {{1}, 1}, {{19}, 1}, {{3, 3}, 100}};',
    '  for (auto& f : fixed) if (smallestDivisor(f.first, f.second) != ref(f.first, f.second)) return 1;',
    '  if (smallestDivisor({1000000, 1000000}, 2) != 1000000) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a(1 + rand() % 12);',
    '    for (int& x : a) x = 1 + rand() % 70;',
    '    int lim = (int)a.size() + rand() % 80;',
    '    if (smallestDivisor(a, lim) != ref(a, lim)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Large boxes mean few trips but heavy lifting. You look for the smallest box that still keeps the number of trips within the limit.',
    uses: [
      { title: 'The smallest box', detail: 'Several piles must be moved in at most $9$ trips, one pile at a time. The divisor is the size of the box.' },
      { title: 'Shrinking pictures', detail: 'Divide all sizes by the same factor so that the total fits into the space, and choose the smallest factor that does it.' }
    ]
  },
  story: {
    title: 'The same question in a new coat',
    text: '"Koko eating bananas" asks for the slowest speed that empties all piles in time. Here you want the smallest divisor that keeps the sum small. Read "speed" for "divisor" and "hours" for "limit" and the two are the same problem. Seeing that is worth more than solving it twice.'
  },
  guessFirst: {
    question: 'The list is [10, 10]. The divisor is $3$, and each result is rounded up. What is the sum?',
    choices: ['$6$', '$7$', '$8$'],
    correctIndex: 2,
    explanation: '$10 / 3$ rounded up is $4$. Each number is rounded by itself, so the sum is $4 + 4 = 8$, not $20 / 3$ rounded up.'
  },
  onlyOneNote: 'Trying $1, 2, 3, \\dots$ until the sum is small enough is the other way. You can see it in "Koko eating bananas", so here is only the fast one.',
  approaches: [
    {
      id: 'search-divisor',
      name: 'Binary search on the divisor',
      wasteful: null,
      idea: 'A larger divisor never makes the sum larger. So the divisors answer "small enough?" with no, no, yes, yes. Find the first yes by halving.',
      hasCallStack: false,
      pseudo: [
        'procedure sumFor(nums, divisor):',
        '  total = 0',
        '  for each x in nums:',
        '    total = total + (x + divisor - 1) / divisor',
        '  return total',
        'procedure smallestDivisor(nums, limit):',
        '  low = 1',
        '  high = max(nums)',
        '  while low < high:',
        '    mid = low + (high - low) / 2',
        '    if sumFor(nums, mid) <= limit:',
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
        'long long sumFor(const vector<int>& nums, int divisor) {',
        '    long long total = 0;',
        '    for (int x : nums) {',
        '        total += (x + divisor - 1LL) / divisor;',
        '    }',
        '    return total;',
        '}',
        '',
        'int smallestDivisor(const vector<int>& nums, int limit) {',
        '    int low = 1;',
        '    int high = 1;',
        '    for (int x : nums) {',
        '        high = max(high, x);',
        '    }',
        '    while (low < high) {',
        '        int mid = low + (high - low) / 2;',
        '        if (sumFor(nums, mid) <= limit) {',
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
          question: 'Divisor $4$ gives a sum that is too large. Can divisor $3$ be the answer?',
          answer: 'It cannot. Dividing by less gives larger results, so the sum is at least as large.',
          choices: [
            { text: '$3$ gives a sum at least as large, so it fails too', why: 'That is why one test can rule out many divisors.', right: true },
            { text: '$3$ may give a smaller sum', why: 'Each number divided by $3$ is at least as large as divided by $4$.' },
            { text: 'You must test $3$ to know', why: 'The order of the divisors already tells you.' }
          ],
          code: ['test the middle divisor; the sum tells you which half to keep'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What is one test of a divisor made of?',
          answer: 'One walk through the list: divide each number, round up, add.',
          choices: [
            { text: 'Dividing, rounding up and adding, number by number', why: 'Each number is rounded by itself.', right: true },
            { text: 'Adding all numbers and dividing once', why: 'The rounding would then be wrong.' },
            { text: 'Finding a divisor of all numbers', why: 'Nothing has to divide evenly here.' }
          ],
          code: ['for each x in nums:', '  add x divided by the divisor, rounded up'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you round $7 / 3$ up with whole-number division?',
          answer: '`(7 + 3 - 1) / 3 = 9 / 3 = 3`.',
          choices: [
            { text: '`(7 + 3 - 1) / 3`', why: 'Adding one less than the divisor lifts every remainder to the next whole number.', right: true },
            { text: '`7 / 3 + 1`', why: 'It is right here, but for $6 / 3$ it gives $3$.' },
            { text: '`(7 + 3) / 3`', why: 'Also right here, but $6$ would give $3$ and not $2$.' }
          ],
          code: ['procedure sumFor(nums, divisor):', '  total = 0', '  for each x in nums:', '    total = total + (x + divisor - 1) / divisor', '  return total'],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which divisors are worth looking at?',
          answer: 'From $1$ to the largest number. At the largest number every result is $1$, and it cannot get smaller.',
          choices: [
            { text: 'From $1$ to the largest number', why: 'A larger divisor would not change the sum any more.', right: true },
            { text: 'From $1$ to the limit', why: 'The limit is about the sum. The divisor may have to be larger.' },
            { text: 'From $0$ to the largest number', why: 'You cannot divide by $0$.' }
          ],
          code: ['procedure sumFor(nums, divisor):', '  total = 0', '  for each x in nums:', '    total = total + (x + divisor - 1) / divisor', '  return total', 'procedure smallestDivisor(nums, limit):', '  low = 1', '  high = max(nums)', '  test the middle divisor and drop a half'],
          added: [5, 6, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'The middle divisor keeps the sum within the limit. What is still possible?',
          answer: 'This divisor and all smaller ones: `high = mid`.',
          choices: [
            { text: 'This one and the smaller ones', why: 'A smaller one may be enough too, and you want the smallest.', right: true },
            { text: 'Only the smaller ones', why: 'If they all fail, the answer would be lost.' },
            { text: 'Only the larger ones', why: 'They work, but they are not the smallest.' }
          ],
          code: ['procedure sumFor(nums, divisor):', '  total = 0', '  for each x in nums:', '    total = total + (x + divisor - 1) / divisor', '  return total', 'procedure smallestDivisor(nums, limit):', '  low = 1', '  high = max(nums)', '  while low < high:', '    mid = low + (high - low) / 2', '    if sumFor(nums, mid) <= limit:', '      high = mid', '    else:', '      low = mid + 1', '  return low'],
          added: [8, 9, 10, 11, 12, 13, 14]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list has $4$ numbers and the limit is $3$. What is the smallest divisor?',
          answer: 'There is none. Each number adds at least $1$, so the sum is never below $4$. The task promises that this does not happen.',
          choices: [
            { text: 'There is none', why: 'Four results of at least $1$ make at least $4$.', right: true },
            { text: 'The largest number', why: 'It gives a sum of $4$, which is above $3$.' },
            { text: 'A very large number', why: 'Rounding up still leaves $1$ for each.' }
          ],
          code: ['procedure sumFor(nums, divisor):', '  total = 0', '  for each x in nums:', '    total = total + (x + divisor - 1) / divisor', '  return total', 'procedure smallestDivisor(nums, limit):', '  low = 1', '  high = max(nums)', '  while low < high:', '    mid = low + (high - low) / 2', '    if sumFor(nums, mid) <= limit:', '      high = mid', '    else:', '      low = mid + 1', '  return low'],
          added: [6, 7]
        }
      ],
      generateSteps({ nums, limit }) {
        const items = nums.map((val, id) => ({ id, val }));
        const steps = [];
        let low = 1;
        let high = Math.max(...nums);
        let parts = [];
        const push = (o, mid) => steps.push({
          items: items.map((it) => ({ ...it })),
          trays: [
            { label: mid ? `divided by ${mid}, rounded up` : 'divided and rounded up', items: parts.map((val, id) => ({ id: `p${id}`, val })), active: [] },
            { label: 'divisors still possible', items: Array.from({ length: high - low + 1 }, (_, k) => ({ id: `d${low + k}`, val: low + k })), active: mid >= low && mid <= high ? [mid - low] : [] }
          ],
          vars: { limit, low, high }, ...o
        });
        push({ say: `The sum must not be above ${limit}. The divisor is a number from 1 to ${high}, the largest number.`, pseudoLine: [6, 7], cppLine: [13, 14, 15, 16] });
        let asks = 0;
        let mid;
        while (low < high) {
          mid = low + Math.floor((high - low) / 2);
          parts = nums.map((x) => Math.ceil(x / mid));
          const sum = parts.reduce((a, b) => a + b, 0);
          const ok = sum <= limit;
          push({ say: `Test the middle divisor ${mid}: ${parts.join(' + ')} = ${sum}.`, vars: { limit, low, high, mid, sum }, pseudoLine: [0, 1, 2, 3, 4], cppLine: [4, 5, 6, 7, 9], active: nums.map((_, i) => i) }, mid);
          if (asks < 3 && mid > low) {
            asks++;
            push({
              say: `Divisor ${mid} gives ${sum}, and the limit is ${limit}.`, vars: { limit, low, high, mid, sum }, pseudoLine: 9, cppLine: 19,
              ask: ask(`Divisor ${mid} gives the sum ${sum}, and the limit is ${limit}. Which divisors stay?`,
                [`${low} to ${mid}`, ok ? `${mid} is good enough, so nothing larger can be the smallest.` : `${mid} is too small, and the ones below it give even larger sums.`, ok],
                [`${mid + 1} to ${high}`, ok ? 'They are good enough too, but larger than needed.' : `${mid} and all smaller ones are ruled out.`, !ok],
                [`Only ${mid}`, ok ? 'A smaller one may be good enough as well.' : 'It has just failed.'])
            }, mid);
          }
          if (ok) high = mid;
          else low = mid + 1;
          push(ok ? { say: `${sum} is not above ${limit}. Keep ${mid} and the smaller divisors.`, pseudoLine: [10, 11], cppLine: [20, 21] } : { say: `${sum} is above ${limit}. Drop ${mid} and the smaller divisors.`, pseudoLine: [12, 13], cppLine: [22, 23] }, mid);
        }
        parts = nums.map((x) => Math.ceil(x / low));
        push({ say: `One divisor is left: ${low}. The sum is ${parts.join(' + ')} = ${parts.reduce((a, b) => a + b, 0)}.`, pseudoLine: 14, cppLine: 26, result: low }, low);
        return steps;
      }
    }
  ],
  slips: [
    'Dividing the total instead of each number. Every number is rounded up by itself.',
    'Starting `low` at $0$ and dividing by zero.',
    'Taking the limit as the upper end. A list with one large number and a limit of $1$ needs that number itself as divisor.'
  ],
  quiz: [
    {
      q: 'The list is [6, 6] and the limit is $4$. What is the smallest divisor?',
      choices: [
        { text: '$3$', why: '6 / 3 = 2 for both, and the sum is 4.', right: true },
        { text: '$2$', why: 'Then each gives 3 and the sum is 6.' },
        { text: '$6$', why: 'It is good enough with a sum of 2, but not the smallest.' }
      ]
    },
    {
      q: 'The limit is at least the sum of all numbers. What is the answer?',
      choices: [
        { text: '$1$', why: 'Dividing by 1 changes nothing, and the sum already fits.', right: true },
        { text: 'The largest number', why: 'That works too, but 1 is smaller.' },
        { text: '$0$', why: 'Division by zero is not allowed.' }
      ]
    },
    {
      q: 'Divisor $5$ is good enough, and divisor $4$ is not. What is the answer?',
      choices: [
        { text: '$5$', why: 'Everything below 4 fails too, so 5 is the first that works.', right: true },
        { text: '$4$', why: 'It has failed.' },
        { text: 'You still have to test $1$ to $3$', why: 'They give sums that are at least as large as divisor 4.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log m)$',
    timeExplain: 'With a largest number of $m$ there are about $\\log_2 m$ tests, and each one walks through all $n$ numbers.',
    space: '$O(1)$',
    spaceExplain: 'Only the ends and one sum are kept.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/find-the-smallest-divisor',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/maths-and-number-theory/find-the-smallest-divisor-given-a-threshold'
  }
};
