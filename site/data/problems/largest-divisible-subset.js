// One labelled row under the stage.
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// A table: plain values in, tiles with fixed ids out.
const cells = (rows, active = [], done = []) => ({ rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active, done });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'largest-divisible-subset',
  topic: 'dp',
  title: 'Largest Divisible Subset',
  summary: 'You get different positive whole numbers. Choose as many as possible so that of any two chosen numbers, one divides the other without a rest. (If several choices are equally large, any of them counts. This lesson returns the one its method finds, in rising order.)',
  defaultInput: { nums: [16, 3, 4, 8, 12, 2] },
  extraInputs: [{ nums: [7] }, { nums: [3, 5, 7] }, { nums: [1, 2, 4, 8] }],
  makeInput() {
    const pool = [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 16, 18, 20, 24, 30, 36].sort(() => Math.random() - 0.5);
    return { nums: pool.slice(0, 6) };
  },
  expected({ nums }) {
    const a = [...nums].sort((x, y) => x - y);
    const long = (i) => 1 + Math.max(0, ...a.map((_, j) => (j < i && a[i] % a[j] === 0 ? long(j) : 0)));
    const all = a.map((_, i) => long(i));
    let i = all.indexOf(Math.max(...all));
    const out = [a[i]];
    while (all[i] > 1) {
      i = a.findIndex((x, j) => j < i && a[i] % x === 0 && all[j] === all[i] - 1);
      out.unshift(a[i]);
    }
    return out;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  for (int t = 0; t < 400; ++t) {',
    '    set<int> s;',
    '    for (int i = 0, m = 1 + rand() % 10; i < m; ++i) s.insert(1 + rand() % 40);',
    '    vector<int> a(s.begin(), s.end());',
    '    int n = a.size();',
    '    size_t want = 0;',
    '    for (int m = 1; m < (1 << n); ++m) {',
    '      bool ok = true;',
    '      size_t c = 0;',
    '      for (int i = 0; i < n; ++i) if ((m >> i) & 1) {',
    '        ++c;',
    '        for (int j = 0; j < i; ++j) if (((m >> j) & 1) && a[i] % a[j] != 0) ok = false;',
    '      }',
    '      if (ok) want = max(want, c);',
    '    }',
    '    for (int i = n - 1; i > 0; --i) swap(a[i], a[rand() % (i + 1)]);',
    '    vector<int> r = largestChain(a);',
    '    if (r.size() != want) return 1;',
    '    for (size_t i = 0; i < r.size(); ++i) {',
    '      if (!s.count(r[i])) return 1;',
    '      for (size_t j = 0; j < i; ++j) if (r[i] == r[j] || r[i] % r[j] != 0) return 1;',
    '    }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Every pair must fit together. That sounds like a lot of checking, until you put the numbers in order.',
    uses: [
      { title: 'Boxes in boxes', detail: 'If box A fits into B and B into C, then A fits into C. You only need to check neighbours.' },
      { title: 'Sizes of screws and grids', detail: 'Parts are often made so that each larger size is a multiple of the smaller ones.' }
    ]
  },
  story: {
    title: 'Order makes pairs into neighbours',
    text: 'Sort the numbers. If $3$ divides $6$ and $6$ divides $24$, then $3$ also divides $24$. So in rising order, each number has to fit only the one chosen just before it, and all earlier ones fit as well. The task becomes a well-known one: the longest chain in a row, only with "divides" instead of "is smaller".'
  },
  guessFirst: {
    question: 'You have the chain $2, 4, 12$ and want to add $36$. What do you have to check?',
    choices: ['That $2$, $4$ and $12$ all divide $36$', 'Only that $12$ divides $36$', 'That $36$ is larger than $2 + 4 + 12$'],
    correctIndex: 1,
    explanation: '$2$ and $4$ divide $12$, so they also divide everything that $12$ divides.'
  },
  onlyOneNote: 'After sorting, this is Print Longest Increasing Subsequence with another test. That is the one idea.',
  approaches: [
    {
      id: 'sort-and-chain',
      name: 'Sort, then build the longest chain',
      wasteful: null,
      idea: 'Sort the numbers. For each, find the longest chain that ends there, and note the number before it. Then walk back from the best end.',
      hasCallStack: false,
      pseudo: [
        'procedure largestChain(nums):',
        '  sort nums',
        '  n = length of nums',
        '  long = array of size n filled with 1',
        '  from = array of size n filled with -1',
        '  end = 0',
        '  for i from 1 to n - 1:',
        '    for j from 0 to i - 1:',
        '      if nums[i] mod nums[j] == 0 and long[j] + 1 > long[i]:',
        '        long[i] = long[j] + 1',
        '        from[i] = j',
        '    if long[i] > long[end]:',
        '      end = i',
        '  answer = empty list',
        '  i = end',
        '  while i != -1:',
        '    append nums[i] to answer',
        '    i = from[i]',
        '  reverse answer',
        '  return answer'
      ],
      cpp: [
        '#include <algorithm>',
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> largestChain(vector<int> nums) {',
        '    sort(nums.begin(), nums.end());',
        '    int n = nums.size();',
        '    vector<int> len(n, 1);',
        '    vector<int> from(n, -1);',
        '    int end = 0;',
        '    for (int i = 1; i < n; i++) {',
        '        for (int j = 0; j < i; j++) {',
        '            if (nums[i] % nums[j] == 0 && len[j] + 1 > len[i]) {',
        '                len[i] = len[j] + 1;',
        '                from[i] = j;',
        '            }',
        '        }',
        '        if (len[i] > len[end]) {',
        '            end = i;',
        '        }',
        '    }',
        '    vector<int> answer;',
        '    int i = end;',
        '    while (i != -1) {',
        '        answer.push_back(nums[i]);',
        '        i = from[i];',
        '    }',
        '    reverse(answer.begin(), answer.end());',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Why does it help to sort the numbers?',
          answer: 'Then each number must fit only the one chosen just before it.',
          choices: [
            { text: 'If each divides the next, all earlier ones divide it too', why: 'Checking neighbours is enough.', right: true },
            { text: 'Small numbers are always part of the answer', why: 'Often a small number fits none of the others.' },
            { text: 'Sorted numbers are multiples of each other', why: '$3$ and $4$ are sorted and do not divide.' }
          ],
          code: ['in rising order: chosen numbers form a chain, each divides the next'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats after sorting?',
          answer: 'For each number, find the longest chain that ends there.',
          choices: [
            { text: 'Look at all smaller numbers and take the best chain that fits', why: 'One entry for each number.', right: true },
            { text: 'Try all choices of numbers', why: 'There are $2^n$.' },
            { text: 'Divide each number by the one before it', why: 'The one before it in the list may not be in the chain.' }
          ],
          code: ['sort the numbers', 'for each number: find the longest chain that ends with it'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'When may number $j$ stand directly before number $i$?',
          answer: 'When `nums[j]` divides `nums[i]`.',
          choices: [
            { text: '`nums[i] mod nums[j] == 0`', why: 'The larger one is divided by the smaller one.', right: true },
            { text: '`nums[j] mod nums[i] == 0`', why: 'A smaller number divided by a larger one always leaves a rest.' },
            { text: '`nums[j] < nums[i]` is enough', why: 'Being smaller does not mean dividing.' }
          ],
          code: ['sort the numbers', 'for each number i:', '  for each number j before it that divides it:', '    chain of i = longest chain of such a j, plus 1'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store to give back the numbers themselves?',
          answer: 'The length of each chain and the place of the number before.',
          choices: [
            { text: '`long` and `from`', why: 'With `from` you walk back from the best end.', right: true },
            { text: 'Only `long`', why: 'Numbers with lengths $1, 2, 3$ need not belong to one chain.' },
            { text: 'All chains in full', why: 'That copies much more than needed.' }
          ],
          code: ['procedure largestChain(nums):', '  sort nums', '  n = length of nums', '  long = array of size n filled with 1', '  from = array of size n filled with -1', '  end = 0', '  for i from 1 to n - 1:', '    for j from 0 to i - 1:', '      if nums[i] mod nums[j] == 0 and long[j] + 1 > long[i]:', '        long[i] = long[j] + 1', '        from[i] = j', 'walk back from the end of the longest chain'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
        },
        {
          label: '5. The decision (condition)',
          question: 'Several $j$ fit. Which one do you take?',
          answer: 'The one with the longest chain.',
          choices: [
            { text: 'Replace only if `long[j] + 1` is larger', why: 'So the best one so far stays.', right: true },
            { text: 'The largest $j$', why: 'The nearest number can have a short chain.' },
            { text: 'The smallest number', why: 'It often has a chain of length $1$.' }
          ],
          code: ['procedure largestChain(nums):', '  sort nums', '  n = length of nums', '  long = array of size n filled with 1', '  from = array of size n filled with -1', '  end = 0', '  for i from 1 to n - 1:', '    for j from 0 to i - 1:', '      if nums[i] mod nums[j] == 0 and long[j] + 1 > long[i]:', '        long[i] = long[j] + 1', '        from[i] = j', '    if long[i] > long[end]:', '      end = i', '  answer = empty list', '  i = end', '  while i != -1:', '    append nums[i] to answer', '    i = from[i]', '  reverse answer', '  return answer'],
          added: [11, 12, 13, 14, 15, 16, 17, 18, 19]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'No number divides another. What comes out?',
          answer: 'A single number.',
          choices: [
            { text: 'A chain of length $1$', why: 'One number alone breaks no rule.', right: true },
            { text: 'An empty list', why: 'One number is always allowed.' },
            { text: 'All numbers', why: 'Not a single pair of them would fit.' }
          ],
          code: ['procedure largestChain(nums):', '  sort nums', '  n = length of nums', '  long = array of size n filled with 1', '  from = array of size n filled with -1', '  end = 0', '  for i from 1 to n - 1:', '    for j from 0 to i - 1:', '      if nums[i] mod nums[j] == 0 and long[j] + 1 > long[i]:', '        long[i] = long[j] + 1', '        from[i] = j', '    if long[i] > long[end]:', '      end = i', '  answer = empty list', '  i = end', '  while i != -1:', '    append nums[i] to answer', '    i = from[i]', '  reverse answer', '  return answer'],
          added: [3, 4, 5]
        }
      ],
      generateSteps({ nums: given }) {
        const nums = [...given].sort((a, b) => a - b);
        const n = nums.length;
        const long = Array(n).fill(1);
        const from = Array(n).fill(-1);
        const steps = [];
        let asks = 0;
        let end = 0;
        let answer = [];
        const push = (o, hot = [], old = []) => steps.push({ items: [], grid: cells([['place', ...nums.map((_, i) => i)], ['number', ...nums], ['length', ...long], ['before', ...from.map((x) => (x < 0 ? '–' : x))]], hot.flatMap((i) => [[1, i + 1], [2, i + 1], [3, i + 1]]), old.map((i) => [1, i + 1])), trays: answer.length ? [tray('answer', answer)] : [], ...o });
        push({ say: `Sorted: ${nums.join(', ')}. Each number alone is a chain of length 1.`, pseudoLine: 1, cppLine: 5 });
        for (let i = 1; i < n; i++) {
          const fit = nums.map((_, j) => j).filter((j) => j < i && nums[i] % nums[j] === 0);
          const o = { say: `Which smaller numbers divide ${nums[i]}?`, pseudoLine: 7, cppLine: 11 };
          const best = Math.max(0, ...fit.map((j) => long[j]));
          if (asks < 3 && fit.length > 1) {
            asks++;
            o.ask = ask(`${nums[i]} is divided by ${fit.map((j) => `${nums[j]} (chain of length ${long[j]})`).join(', ')}. How long is the best chain that ends with ${nums[i]}?`, [best + 1, `Add ${nums[i]} to the longest of these chains.`, true], [best, `${nums[i]} itself counts too.`], [fit.length + 1, 'These numbers need not divide each other.'], [best + 2, `Only ${nums[i]} is added.`]);
          }
          push(o, [i], fit);
          if (!fit.length) {
            push({ say: `None of them. The chain of ${nums[i]} stays at 1.`, pseudoLine: 7, cppLine: 11 }, [i]);
            continue;
          }
          const j = fit.find((x) => long[x] === best);
          long[i] = best + 1;
          from[i] = j;
          if (long[i] > long[end]) end = i;
          push({ say: `${nums[j]} divides ${nums[i]} and has the longest chain. New length: ${long[i]}.`, pseudoLine: [8, 9, 10], cppLine: [12, 13, 14] }, [i], [j]);
        }
        push({ say: `The longest chain ends with ${nums[end]}. Walk back along the noted places.`, pseudoLine: [11, 12], cppLine: [17, 18] }, [end]);
        for (let i = end; i !== -1; i = from[i]) answer.push(nums[i]);
        push({ say: `The way back gives ${answer.join(', ')}.`, pseudoLine: [13, 14, 15, 16, 17], cppLine: [21, 22, 23, 24, 25] }, answer.map((x) => nums.indexOf(x)));
        answer = [...answer].reverse();
        push({ say: `Turned round: ${answer.join(', ')}.`, pseudoLine: [18, 19], cppLine: [27, 28], result: answer });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting to sort. Then checking neighbours is not enough.',
    'Dividing the smaller number by the larger one.',
    'Thinking that numbers which all divide a third one also divide each other. $4$ and $6$ both divide $12$.'
  ],
  quiz: [
    {
      q: 'Does $1$ always belong to a largest choice, if it is in the list?',
      choices: [
        { text: 'It does', why: '$1$ divides every number, so it can always be put in front.', right: true },
        { text: 'It does not', why: 'Leaving it out never makes a chain longer.' },
        { text: 'Only if the list has even numbers', why: '$1$ divides odd numbers as well.' }
      ]
    },
    {
      q: 'The list is $[2, 3, 4, 9, 8]$. How large is the best choice?',
      choices: [
        { text: '$3$', why: '$2, 4, 8$.', right: true },
        { text: '$2$', why: '$3, 9$ is a chain, but there is a longer one.' },
        { text: '$5$', why: '$2$ and $3$ do not fit together.' }
      ]
    },
    {
      q: 'All numbers are at most $1000$. How long can a chain be at most?',
      choices: [
        { text: '$10$', why: 'Each step at least doubles: $1, 2, 4, \\ldots, 512$.', right: true },
        { text: '$1000$', why: 'Neighbours in a chain differ by a factor of at least $2$.' },
        { text: '$32$', why: 'That is about the root of $1000$, which has nothing to do with it.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^2)$',
    timeExplain: 'Each number is compared with all smaller ones. Sorting takes less.',
    space: '$O(n)$',
    spaceExplain: 'One length and one place for each number.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/largest-divisible-subset',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/largest-divisible-subset'
  }
};
