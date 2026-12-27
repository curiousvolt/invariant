// A table: plain values in, tiles with fixed ids out.
const cells = (rows, active = [], done = []) => ({ rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active, done });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'number-of-longest-increasing-subsequences',
  topic: 'dp',
  title: 'Number of Longest Increasing Subsequences',
  summary: 'From a list of numbers, strike out some so that the rest rises from left to right and is as long as possible. In how many ways can that be done? (Choices of different places count as different, even if the numbers are equal.)',
  defaultInput: { nums: [1, 3, 5, 4, 7, 2] },
  extraInputs: [{ nums: [5] }, { nums: [2, 2, 2] }, { nums: [1, 2, 4, 3, 5, 4, 7, 2] }],
  makeInput() {
    return { nums: Array.from({ length: 6 }, () => 1 + Math.floor(Math.random() * 9)) };
  },
  expected({ nums }) {
    const count = {};
    for (let m = 1; m < 1 << nums.length; m++) {
      const pick = nums.filter((_, i) => (m >> i) & 1);
      if (pick.every((x, i) => !i || pick[i - 1] < x)) count[pick.length] = (count[pick.length] || 0) + 1;
    }
    return count[Math.max(...Object.keys(count))];
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = 1 + rand() % 11;',
    '    vector<int> a(n), c(n + 1);',
    '    for (int& x : a) x = rand() % 10;',
    '    int best = 0;',
    '    for (int m = 1; m < (1 << n); ++m) {',
    '      int last = -1, len = 0;',
    '      bool ok = true;',
    '      for (int i = 0; i < n; ++i) if ((m >> i) & 1) { ok = ok && a[i] > last; last = a[i]; ++len; }',
    '      if (ok) { ++c[len]; best = max(best, len); }',
    '    }',
    '    if (countLongest(a) != c[best]) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The longest rise is $4$ numbers long. But is there one such rise, or are there twenty?',
    uses: [
      { title: 'How firm is the answer?', detail: 'If there is only one best plan, a small change can ruin it. If there are many, you can switch.' },
      { title: 'Counting best ways', detail: 'The same two arrays count shortest routes, best mixes and more.' }
    ]
  },
  story: {
    title: 'Carry the number of ways along',
    text: 'For each number you already find the length of the best rise that ends there. Now carry a second number: in how many ways that length is reached. If a longer rise turns up, the old ways are worthless: take over the new count. If an equally long one turns up, both kinds are good: add the counts. The answer is the sum over all numbers where the largest length ends.'
  },
  guessFirst: {
    question: 'For the number $7$: a rise of length $3$ in $2$ ways was found. Now another place also gives length $3$, in $1$ way. How many ways are there?',
    choices: ['$1$', '$2$', '$3$'],
    correctIndex: 2,
    explanation: 'The lengths are equal, so the ways are added: $2 + 1$.'
  },
  onlyOneNote: 'Only the plain table is shown, because the count fits into it with two short lines. The faster method for the length needs much more to count.',
  approaches: [
    {
      id: 'length-and-count',
      name: 'Keep length and count',
      wasteful: null,
      idea: 'For each number, keep the longest length of a rise ending there and the number of ways to it. A longer rise replaces the count, an equal one adds to it.',
      hasCallStack: false,
      pseudo: [
        'procedure countLongest(nums):',
        '  n = length of nums',
        '  long = array of size n filled with 1',
        '  ways = array of size n filled with 1',
        '  for i from 1 to n - 1:',
        '    for j from 0 to i - 1:',
        '      if nums[j] < nums[i]:',
        '        if long[j] + 1 > long[i]:',
        '          long[i] = long[j] + 1',
        '          ways[i] = ways[j]',
        '        else if long[j] + 1 == long[i]:',
        '          ways[i] = ways[i] + ways[j]',
        '  best = largest value in long',
        '  answer = 0',
        '  for i from 0 to n - 1:',
        '    if long[i] == best:',
        '      answer = answer + ways[i]',
        '  return answer'
      ],
      cpp: [
        '#include <algorithm>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int countLongest(const vector<int>& nums) {',
        '    int n = nums.size();',
        '    vector<int> len(n, 1);',
        '    vector<int> ways(n, 1);',
        '    for (int i = 1; i < n; i++) {',
        '        for (int j = 0; j < i; j++) {',
        '            if (nums[j] < nums[i]) {',
        '                if (len[j] + 1 > len[i]) {',
        '                    len[i] = len[j] + 1;',
        '                    ways[i] = ways[j];',
        '                } else if (len[j] + 1 == len[i]) {',
        '                    ways[i] += ways[j];',
        '                }',
        '            }',
        '        }',
        '    }',
        '    int best = 0;',
        '    for (int x : len) {',
        '        best = max(best, x);',
        '    }',
        '    int answer = 0;',
        '    for (int i = 0; i < n; i++) {',
        '        if (len[i] == best) {',
        '            answer += ways[i];',
        '        }',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you want to know for each number?',
          answer: 'The longest length of a rise ending there, and in how many ways it is reached.',
          choices: [
            { text: 'Length and number of ways', why: 'Without the length you could not tell which ways count.', right: true },
            { text: 'Only the number of all rises ending there', why: 'Short rises do not count.' },
            { text: 'Only the length', why: 'The task asks how many.' }
          ],
          code: ['for each number: longest length ending there, and number of ways to it'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'For each number, look at all smaller numbers before it.',
          choices: [
            { text: 'Compare it with every earlier number', why: 'Each of them could be the one just before.', right: true },
            { text: 'Compare it with its left neighbour', why: 'Numbers in between may be struck out.' },
            { text: 'Go through all choices', why: 'There are $2^n$.' }
          ],
          code: ['for each number i:', '  for each smaller number j before it: use its length and its ways'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The rise over $j$ is longer than the best so far. What happens to the ways?',
          answer: 'Take over the ways of $j$ and forget the old ones.',
          choices: [
            { text: '`ways[i] = ways[j]`', why: 'The old ways are too short now.', right: true },
            { text: '`ways[i] = 1`', why: 'Each way to $j$ gives a way to $i$.' },
            { text: '`ways[i] + ways[j]`', why: 'The old ways have a smaller length.' }
          ],
          code: ['for each number i, for each smaller number j before it:', '  longer: take over length and ways', '  equally long: add the ways'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do both arrays hold at the start?',
          answer: '$1$ everywhere.',
          choices: [
            { text: 'Length $1$, reached in $1$ way', why: 'The number alone is a rise.', right: true },
            { text: 'Length $0$ in $0$ ways', why: 'Then nothing could ever be counted.' },
            { text: 'Length $1$ in $0$ ways', why: 'Taking over $0$ ways would give $0$ in the end.' }
          ],
          code: ['procedure countLongest(nums):', '  n = length of nums', '  long = array of size n filled with 1', '  ways = array of size n filled with 1', '  for i from 1 to n - 1:', '    for j from 0 to i - 1:', '      longer: take over; equally long: add', 'add up the ways of all numbers with the largest length'],
          added: [0, 1, 2, 3, 4, 5, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'Which ways are added up at the end?',
          answer: 'Those of all numbers where the largest length ends.',
          choices: [
            { text: 'All places with `long[i] == best`', why: 'Longest rises can end at different numbers.', right: true },
            { text: 'Only those of the last number', why: 'It may be the end of a short rise.' },
            { text: 'Those of all numbers', why: 'Shorter rises do not count.' }
          ],
          code: ['procedure countLongest(nums):', '  n = length of nums', '  long = array of size n filled with 1', '  ways = array of size n filled with 1', '  for i from 1 to n - 1:', '    for j from 0 to i - 1:', '      if nums[j] < nums[i]:', '        if long[j] + 1 > long[i]:', '          long[i] = long[j] + 1', '          ways[i] = ways[j]', '        else if long[j] + 1 == long[i]:', '          ways[i] = ways[i] + ways[j]', '  best = largest value in long', '  answer = 0', '  for i from 0 to n - 1:', '    if long[i] == best:', '      answer = answer + ways[i]', '  return answer'],
          added: [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'All numbers are equal, say $2, 2, 2$. What is the answer?',
          answer: '$3$: three rises of length $1$.',
          choices: [
            { text: '$3$', why: 'Each number alone is a longest rise.', right: true },
            { text: '$1$', why: 'Different places count as different choices.' },
            { text: '$0$', why: 'There are rises, but they are short.' }
          ],
          code: ['procedure countLongest(nums):', '  n = length of nums', '  long = array of size n filled with 1', '  ways = array of size n filled with 1', '  for i from 1 to n - 1:', '    for j from 0 to i - 1:', '      if nums[j] < nums[i]:', '        if long[j] + 1 > long[i]:', '          long[i] = long[j] + 1', '          ways[i] = ways[j]', '        else if long[j] + 1 == long[i]:', '          ways[i] = ways[i] + ways[j]', '  best = largest value in long', '  answer = 0', '  for i from 0 to n - 1:', '    if long[i] == best:', '      answer = answer + ways[i]', '  return answer'],
          added: [1, 2, 3]
        }
      ],
      generateSteps({ nums }) {
        const n = nums.length;
        const long = Array(n).fill(1);
        const ways = Array(n).fill(1);
        const steps = [];
        let asks = 0;
        const push = (o, hot = [], old = []) => steps.push({ items: [], grid: cells([['number', ...nums], ['length', ...long], ['ways', ...ways]], hot.flatMap((i) => [[0, i + 1], [1, i + 1], [2, i + 1]]), old.flatMap((i) => [[0, i + 1], [1, i + 1], [2, i + 1]])), ...o });
        push({ say: 'Each number alone is a rise of length 1, in one way.', pseudoLine: [1, 2, 3], cppLine: [5, 6, 7] });
        for (let i = 1; i < n; i++) {
          if (!nums.some((x, j) => j < i && x < nums[i])) {
            push({ say: `Before the ${nums[i]} at place ${i} there is no smaller number.`, pseudoLine: 4, cppLine: 8 }, [i]);
            continue;
          }
          for (let j = 0; j < i; j++) {
            if (nums[j] >= nums[i]) continue;
            const l = long[j] + 1;
            if (l < long[i]) continue;
            const longer = l > long[i];
            const after = longer ? ways[j] : ways[i] + ways[j];
            if (asks < 4 && ((!longer && asks < 4) || (asks < 1 && i > 1))) {
              asks++;
              push({ say: `Compare ${nums[i]} with the ${nums[j]} before it.`, pseudoLine: [5, 6], cppLine: [9, 10], ask: ask(`${nums[i]} has length ${long[i]} in ${ways[i]} ${ways[i] === 1 ? 'way' : 'ways'}. Over ${nums[j]} it gets length ${l} in ${ways[j]} ${ways[j] === 1 ? 'way' : 'ways'}. How many ways does ${nums[i]} have now?`, [after, longer ? 'The rise is longer, so only the new ways count.' : 'Both are equally long, so add them.', true], [ways[i] + ways[j], 'The old ways are shorter now.'], [longer ? 0 : ways[j], longer ? 'The new ways count.' : 'The old ways are just as long.'], [ways[i] + ways[j] + 1, 'Use only the two counts.'], [ways[i] + ways[j] + 2, 'Use only the two counts.']) }, [i], [j]);
            }
            long[i] = l;
            ways[i] = after;
            push({ say: longer ? `Over ${nums[j]} the rise gets length ${l}, longer than before. Take over ${after} ${after === 1 ? 'way' : 'ways'}.` : `Over ${nums[j]} the length is ${l} again. Add the ways: ${after}.`, ...(longer ? { pseudoLine: [7, 8, 9], cppLine: [11, 12, 13] } : { pseudoLine: [10, 11], cppLine: [14, 15] }) }, [i], [j]);
          }
        }
        const best = Math.max(...long);
        const ends = long.map((_, i) => i).filter((i) => long[i] === best);
        const answer = ends.reduce((s, i) => s + ways[i], 0);
        push({ say: `The largest length is ${best}. It ends at ${ends.length} ${ends.length === 1 ? 'number' : 'numbers'}. Add their ways: ${answer}.`, pseudoLine: [12, 13, 14, 15, 16], cppLine: [20, 21, 22, 24, 25, 26, 27], result: answer }, ends);
        return steps;
      }
    }
  ],
  slips: [
    'Adding the ways when a longer rise is found. The old ways must go.',
    'Counting only the rises that end at the last number.',
    'Setting the count to $1$ instead of taking over all ways of `j`.'
  ],
  quiz: [
    {
      q: 'Why must `long[j]` and `ways[j]` be final before $i$ uses them?',
      choices: [
        { text: 'Otherwise some rises over $j$ would be missed', why: 'Going from left to right, they are final.', right: true },
        { text: 'Because they are deleted afterwards', why: 'They stay in the arrays.' },
        { text: 'They need not be final', why: 'A later change of $j$ would not reach $i$.' }
      ]
    },
    {
      q: 'What is the answer for $[1, 2, 4, 3]$?',
      choices: [
        { text: '$2$', why: '$1, 2, 4$ and $1, 2, 3$.', right: true },
        { text: '$1$', why: 'Both ends have length $3$.' },
        { text: '$4$', why: 'That is how many numbers there are.' }
      ]
    },
    {
      q: 'Can the count get very large?',
      choices: [
        { text: 'It can, it may double every few numbers', why: 'For long lists a large number type is needed.', right: true },
        { text: 'It is at most $n$', why: 'One number can be reached in very many ways.' },
        { text: 'It is at most $n^2$', why: 'Choices multiply along the rise.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^2)$',
    timeExplain: 'Each number is compared with all numbers before it.',
    space: '$O(n)$',
    spaceExplain: 'Two values for each number.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/number-of-longest-increasing-subsequences',
    blog: null
  }
};
