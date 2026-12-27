// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'kth-missing-positive-number',
  topic: 'binary-search',
  title: 'Kth Missing Positive Number',
  summary: 'You get a growing list of positive whole numbers with gaps, and a number $k$. Find the $k$-th positive whole number that is not in the list.',
  defaultInput: { nums: [2, 3, 4, 7, 11], k: 5 },
  extraInputs: [{ nums: [1, 2, 3], k: 2 }, { nums: [5], k: 3 }, { nums: [1], k: 1 }],
  makeInput() {
    const n = 4 + Math.floor(Math.random() * 4);
    const nums = [];
    let v = 0;
    for (let i = 0; i < n; i++) nums.push((v += 1 + Math.floor(Math.random() * 4)));
    return { nums, k: 1 + Math.floor(Math.random() * 8) };
  },
  expected({ nums, k }) {
    for (let v = 1, left = k; ; v++) if (!nums.includes(v) && --left === 0) return v;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a, int k) { for (int v = 1;; ++v) { bool in = false; for (int x : a) if (x == v) in = true; if (!in && --k == 0) return v; } };',
    '  vector<pair<vector<int>, int>> fixed = {{{2, 3, 4, 7, 11}, 5}, {{1, 2, 3, 4}, 2}, {{10}, 9}, {{10}, 10}, {{1}, 1}, {{3, 10}, 1}, {{3, 10}, 2}, {{3, 10}, 3}};',
    '  for (auto& f : fixed) if (kthMissing(f.first, f.second) != ref(f.first, f.second)) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<int> a;',
    '    int v = 0, n = 1 + rand() % 12;',
    '    for (int i = 0; i < n; ++i) a.push_back(v += 1 + rand() % 5);',
    '    int k = 1 + rand() % 40;',
    '    if (kthMissing(a, k) != ref(a, k)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'One look at a single number in the list tells you how many numbers are missing before it. That turns counting gaps into a search.',
    uses: [
      { title: 'Which seat is free?', detail: 'Taken seats are known in order. The $k$-th free seat can be found without walking past all of them.' },
      { title: 'Lost tickets', detail: 'Tickets are numbered from $1$. If ticket $20$ lies on the $15$th place of the sorted pile, five tickets before it are missing.' }
    ]
  },
  story: {
    title: 'Reading gaps from the position',
    text: 'If nothing were missing, the list would be $1, 2, 3, \\dots$ and position $i$ would hold $i + 1$. When it holds more than that, the difference is exactly the number of missing values before it. Every number in the list carries this secret count with it.'
  },
  guessFirst: {
    question: 'The list is [2, 3, 4, 7, 11]. How many positive numbers are missing before the $7$?',
    choices: ['$2$', '$3$', '$6$'],
    correctIndex: 1,
    explanation: '$1$, $5$ and $6$. The $7$ is the fourth number in the list, and $7 - 4 = 3$.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'shift',
      name: 'Push the answer to the right',
      wasteful: null,
      idea: 'If the list were empty, the answer would be $k$. Each number of the list that is not above the answer takes up one place, so it pushes the answer one further.',
      hasCallStack: false,
      pseudo: [
        'answer = k',
        'for each x in nums:',
        '  if x > answer:',
        '    break',
        '  answer = answer + 1',
        'return answer'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int kthMissing(const vector<int>& nums, int k) {',
        '    int answer = k;',
        '    for (int x : nums) {',
        '        if (x > answer) {',
        '            break;',
        '        }',
        '        answer++;',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Suppose the list is empty. What is the $k$-th missing number?',
          answer: '$k$ itself, because $1, 2, 3, \\dots$ are all missing.',
          choices: [
            { text: '$k$', why: 'Every number is missing, so the $k$-th one is $k$.', right: true },
            { text: '$1$', why: 'That is the first missing one.' },
            { text: 'There is none', why: 'Numbers go on for ever, so there is always a $k$-th missing one.' }
          ],
          code: ['start with k; every number in the list that comes before the answer pushes it one further'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Take the next number of the list and see whether it lies before the answer.',
          choices: [
            { text: 'Comparing the next number with the current answer', why: 'Each one either pushes the answer or ends the loop.', right: true },
            { text: 'Counting $1, 2, 3, \\dots$ one by one', why: 'That works, but it takes as many steps as the answer is large.' },
            { text: 'Searching the list for the answer', why: 'The answer is not in the list.' }
          ],
          code: ['for each x in nums:', '  see whether x comes before the answer'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The answer so far is $5$ and the list holds a $2$. What changes?',
          answer: '$2$ is not missing, so only $4$ of the first $5$ numbers are. The answer moves to $6$.',
          choices: [
            { text: 'The answer becomes $6$', why: 'One number below it is taken, so you need one more.', right: true },
            { text: 'The answer stays $5$', why: '$2$ is taken, so $5$ is only the fourth missing number.' },
            { text: 'The answer becomes $7$', why: 'One taken number moves it by one, not by two.' }
          ],
          code: ['for each x in nums:', '  if x is not above the answer, answer = answer + 1'],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which number do you carry along?',
          answer: 'The answer for the part of the list seen so far, starting with $k$.',
          choices: [
            { text: '`answer`, starting at $k$', why: 'After each number it is right for the list up to there.', right: true },
            { text: 'How many gaps you have seen', why: 'You would then still have to find the gap itself.' },
            { text: 'The previous number', why: 'It is not needed for this test.' }
          ],
          code: ['answer = k', 'for each x in nums:', '  if x is not above the answer, answer = answer + 1'],
          added: [0]
        },
        {
          label: '5. The decision (condition)',
          question: '`x` is larger than the answer. Can a later number still push it?',
          answer: 'It cannot. All later numbers are larger still. You can stop.',
          choices: [
            { text: 'Nothing can push it any more, so stop', why: 'The list grows, and only numbers up to the answer count.', right: true },
            { text: 'A later number may be smaller', why: 'The list is sorted.' },
            { text: '`x` pushes it as well', why: 'Numbers after the answer take no place before it.' }
          ],
          code: ['answer = k', 'for each x in nums:', '  if x > answer:', '    break', '  answer = answer + 1', 'return answer'],
          added: [2, 3, 4, 5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: '`x` is exactly equal to the answer. Push or stop?',
          answer: 'Push. The answer must be a missing number, and `x` is in the list.',
          choices: [
            { text: 'Push the answer one further', why: 'That is why the test is `x > answer` and not `x >= answer`.', right: true },
            { text: 'Stop, the answer is found', why: 'A number in the list is not missing.' },
            { text: 'Go on without a change', why: 'Then you would return a number that is in the list.' }
          ],
          code: ['answer = k', 'for each x in nums:', '  if x > answer:', '    break', '  answer = answer + 1', 'return answer'],
          added: [2, 4]
        }
      ],
      generateSteps({ nums, k }) {
        const items = nums.map((val, id) => ({ id, val }));
        const steps = [];
        let answer = k;
        const push = (o) => steps.push({ items: items.map((it) => ({ ...it })), vars: { k, answer }, ...o });
        push({ say: `With an empty list, missing number ${k} would be ${k}.`, pseudoLine: 0, cppLine: 4 });
        let asks = 0;
        let i = 0;
        for (; i < nums.length; i++) {
          const x = nums[i];
          const stop = x > answer;
          if (asks < 3 && (stop || asks < 2)) {
            asks++;
            push({
              say: `The next number is ${x}. The answer so far is ${answer}.`, pseudoLine: 1, cppLine: 5, compare: [i], sorted: items.map((_, j) => j).filter((j) => j < i),
              ask: ask(`The answer so far is ${answer} and ${x} is in the list. What happens?`,
                [`The answer becomes ${answer + 1}`, stop ? `${x} lies behind ${answer}, so it takes no place before it.` : `${x} is not missing, so one more number is needed.`, !stop],
                [`Stop, the answer is ${answer}`, stop ? `${x} and all later numbers lie behind it.` : x === answer ? `${x} is in the list, so it is not missing.` : `${x} was counted as missing, but it is in the list.`, stop],
                [`The answer becomes ${x}`, `${x} is in the list, so it is not missing.`])
            });
          }
          if (stop) break;
          answer++;
          push({ say: `${x} is taken and not above ${answer - 1}. The answer moves on to ${answer}.`, pseudoLine: 4, cppLine: 9, active: [i], sorted: items.map((_, j) => j).filter((j) => j <= i) });
        }
        if (i < nums.length) push({ say: `${nums[i]} is above ${answer}. Nothing can push the answer any more.`, pseudoLine: [2, 3], cppLine: [6, 7], active: [i], sorted: items.map((_, j) => j).filter((j) => j < i) });
        push({ say: `The ${k === 1 ? 'first' : k === 2 ? 'second' : k === 3 ? 'third' : `${k}th`} missing number is ${answer}.`, pseudoLine: 5, cppLine: 11, sorted: items.map((_, j) => j).filter((j) => j < i), result: answer });
        return steps;
      }
    },
    {
      id: 'halve',
      name: 'Search by missing counts',
      wasteful: 'The numbers in front of the answer are visited one by one, although a single look at a number tells how many are missing before it.',
      idea: 'At position $i$, `nums[i] - (i + 1)` numbers are missing before it. These counts never fall. Search for the first position with at least $k$ missing. If it is position $p$, the answer is $k + p$.',
      hasCallStack: false,
      pseudo: [
        'low = 0',
        'high = length of nums',
        'while low < high:',
        '  mid = low + (high - low) / 2',
        '  if nums[mid] - (mid + 1) >= k:',
        '    high = mid',
        '  else:',
        '    low = mid + 1',
        'return k + low'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int kthMissing(const vector<int>& nums, int k) {',
        '    int low = 0;',
        '    int high = nums.size();',
        '    while (low < high) {',
        '        int mid = low + (high - low) / 2;',
        '        if (nums[mid] - (mid + 1) >= k) {',
        '            high = mid;',
        '        } else {',
        '            low = mid + 1;',
        '        }',
        '    }',
        '    return k + low;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Position $3$ (the fourth place) holds a $7$. How many numbers are missing before it?',
          answer: '$7 - 4 = 3$. Without gaps, the fourth place would hold a $4$.',
          choices: [
            { text: '$3$', why: 'The number is $3$ larger than it would be in a list without gaps.', right: true },
            { text: '$7$', why: 'Then all numbers up to $7$ would be missing.' },
            { text: '$4$', why: 'Four numbers up to there are present, not missing.' }
          ],
          code: ['use the count of missing numbers at each position and search for k'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'These counts are $1, 1, 1, 3, 6$ for the list [2, 3, 4, 7, 11]. Why can you halve?',
          answer: 'They never go down, so "at least $k$ missing?" answers no, no, yes, yes.',
          choices: [
            { text: 'Because the counts never go down', why: 'A later number has at least as many gaps before it.', right: true },
            { text: 'Because the numbers are positive', why: 'That alone gives no order to the counts.' },
            { text: 'Because every count is there', why: '$2$ and $4$ do not appear, and it still works.' }
          ],
          code: ['while more than one place is possible:', '  look at the count in the middle', '  drop a half'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The middle position has fewer than $k$ missing numbers before it. What does that mean?',
          answer: 'The answer lies after this number, so everything up to it is dropped.',
          choices: [
            { text: 'The answer comes after this number', why: 'The $k$-th missing one has not been reached yet.', right: true },
            { text: 'The answer comes before this number', why: 'There are not enough gaps before it.' },
            { text: 'The answer is this number', why: 'A number of the list is never missing.' }
          ],
          code: ['low = 0', 'high = length of nums', 'while low < high:', '  mid = low + (high - low) / 2', '  if at least k are missing before nums[mid], keep the left part', '  else keep the right part'],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'The search ends at place $p$. How many numbers of the list come before the answer?',
          answer: 'Exactly $p$. They stand on the places $0$ to $p - 1$.',
          choices: [
            { text: '$p$ numbers', why: 'All of them had fewer than $k$ missing before them.', right: true },
            { text: '$p + 1$ numbers', why: 'The one at place $p$ already lies behind the answer.' },
            { text: '$k$ numbers', why: '$k$ is the number of missing ones.' }
          ],
          code: ['low = 0', 'high = length of nums', 'while low < high:', '  mid = low + (high - low) / 2', '  if nums[mid] - (mid + 1) >= k:', '    high = mid', '  else:', '    low = mid + 1', 'the answer is k plus the numbers of the list that come before it'],
          added: [4, 5, 6, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'Before the answer there are $p$ numbers from the list, and the answer is the $k$-th missing number. What is it?',
          answer: '$k + p$: all numbers up to the answer are either missing or in the list.',
          choices: [
            { text: '$k + p$', why: '$p$ present ones and $k$ missing ones, the last of them being the answer.', right: true },
            { text: '$k - p$', why: 'The present numbers push the answer up, not down.' },
            { text: '`nums[p] + k`', why: 'You do not need the number itself, and it may not even exist.' }
          ],
          code: ['low = 0', 'high = length of nums', 'while low < high:', '  mid = low + (high - low) / 2', '  if nums[mid] - (mid + 1) >= k:', '    high = mid', '  else:', '    low = mid + 1', 'return k + low'],
          added: [8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list is [1, 2, 3] and $k$ is $2$. What happens?',
          answer: 'No count reaches $2$, so `low` ends at $3$, the length. The answer is $2 + 3 = 5$.',
          choices: [
            { text: '`low` ends at $3$, so the answer is $5$', why: '$4$ and $5$ are the first two missing numbers.', right: true },
            { text: 'The search fails', why: '`high` starts one past the end, so "after the last number" is a possible place.' },
            { text: '`low` ends at $2$, so the answer is $4$', why: '$4$ is only the first missing number.' }
          ],
          code: ['low = 0', 'high = length of nums', 'while low < high:', '  mid = low + (high - low) / 2', '  if nums[mid] - (mid + 1) >= k:', '    high = mid', '  else:', '    low = mid + 1', 'return k + low'],
          added: [1, 8]
        }
      ],
      generateSteps({ nums, k }) {
        const items = nums.map((val, id) => ({ id, val }));
        const n = nums.length;
        const counts = nums.map((x, i) => x - (i + 1));
        const steps = [];
        const seen = new Set();
        let low = 0;
        let high = n;
        const push = (o) => steps.push({
          items: items.map((it) => ({ ...it })),
          sorted: items.map((_, i) => i).filter((i) => i < low || i > high),
          ...(low < high ? { range: [low, Math.min(high, n - 1)] } : {}),
          pointers: { ...(low < n ? (low === high ? { 'low, high': low } : { low }) : {}), ...(high < n && high !== low ? { high } : {}) },
          trays: [{ label: 'missing before this number', items: counts.map((c, id) => ({ id: `m${id}`, val: seen.has(id) ? c : '·' })), active: [] }],
          vars: { k, low, high }, ...o
        });
        push({ say: `Find the first position with at least ${k} missing numbers before it.`, pseudoLine: [0, 1], cppLine: [4, 5] });
        let asks = 0;
        while (low < high) {
          const mid = low + Math.floor((high - low) / 2);
          if (asks < 3) {
            asks++;
            push({
              say: `Position ${mid} holds ${nums[mid]}. Without gaps it would hold ${mid + 1}.`, pseudoLine: 3, cppLine: 7, compare: [mid], special: { [mid]: 'mid' },
              ask: ask(`Position ${mid}, place number ${mid + 1} in the list, holds ${nums[mid]}. How many numbers are missing before it?`,
                [`${counts[mid]}`, `${nums[mid]} - ${mid + 1} = ${counts[mid]}.`, true],
                [`${counts[mid] + 1}`, `Position ${mid} is place number ${mid + 1}, because positions start at 0.`],
                [`${nums[mid]}`, `That would mean that nothing up to ${nums[mid]} is in the list.`],
                [`${counts[mid] + 2}`, `Subtract ${mid + 1}, the number of list numbers up to here.`])
            });
          }
          seen.add(mid);
          const yes = counts[mid] >= k;
          if (yes) high = mid;
          else low = mid + 1;
          push(yes ? { say: `${counts[mid]} are missing before ${nums[mid]}. That is at least ${k}, so the answer lies before it.`, pseudoLine: [4, 5], cppLine: [8, 9], active: [mid] } : { say: `Only ${counts[mid]} ${counts[mid] === 1 ? 'is' : 'are'} missing before ${nums[mid]}. That is less than ${k}, so the answer lies after it.`, pseudoLine: [6, 7], cppLine: [10, 11], active: [mid] });
        }
        push({ say: `${low} ${low === 1 ? 'number' : 'numbers'} of the list ${low === 1 ? 'comes' : 'come'} before the answer. So it is ${k} + ${low} = ${k + low}.`, pseudoLine: 8, cppLine: 14, result: k + low });
        return steps;
      }
    }
  ],
  slips: [
    'Subtracting the position $i$ instead of $i + 1$. The first place has position $0$ but should hold a $1$.',
    'Returning a number that is in the list. The answer is always a missing one.',
    'Forgetting that the answer can lie behind the last number.'
  ],
  quiz: [
    {
      q: 'The list is [4, 5, 6] and $k = 3$. What is the answer?',
      choices: [
        { text: '$3$', why: '1, 2 and 3 are missing, and 3 is the third.', right: true },
        { text: '$7$', why: 'That is the fourth missing number.' },
        { text: '$6$', why: '6 is in the list.' }
      ]
    },
    {
      q: 'Place number $10$ of the list holds $16$. How many numbers are missing before it?',
      choices: [
        { text: '$6$', why: 'Without gaps it would hold 10.', right: true },
        { text: '$16$', why: 'Ten of the numbers up to 16 are present.' },
        { text: '$5$', why: '16 minus 10 is 6.' }
      ]
    },
    {
      q: 'The list is [1, 2, 3, 4] and $k = 1$. What is the answer?',
      choices: [
        { text: '$5$', why: 'Nothing is missing up to 4.', right: true },
        { text: '$4$', why: '4 is in the list.' },
        { text: '$0$', why: 'Only positive numbers count.' }
      ]
    }
  ],
  cost: {
    time: '$O(\\log n)$',
    timeExplain: 'Each look at a middle number halves the possible places. Pushing the answer takes up to $n$ steps.',
    space: '$O(1)$',
    spaceExplain: 'Two positions.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/kth-missing-positive-number',
    blog: null
  }
};
