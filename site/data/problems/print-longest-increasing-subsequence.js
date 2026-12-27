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
  slug: 'print-longest-increasing-subsequence',
  topic: 'dp',
  title: 'Print Longest Increasing Subsequence',
  summary: 'From a list of numbers, strike out some so that the rest rises from left to right and is as long as possible. Give back these numbers, not only how many there are. (If several are equally long, any of them counts. This lesson returns the one that its method finds.)',
  defaultInput: { nums: [10, 22, 9, 33, 21, 50, 41, 60] },
  extraInputs: [{ nums: [5] }, { nums: [9, 7, 5] }, { nums: [1, 2, 3, 4] }, { nums: [3, 3, 3] }],
  makeInput() {
    return { nums: Array.from({ length: 7 }, () => 1 + Math.floor(Math.random() * 30)) };
  },
  expected({ nums }) {
    const long = (i) => 1 + Math.max(0, ...nums.map((_, j) => (j < i && nums[j] < nums[i] ? long(j) : 0)));
    const all = nums.map((_, i) => long(i));
    const best = Math.max(...all);
    let i = all.indexOf(best);
    const out = [nums[i]];
    while (all[i] > 1) {
      i = nums.findIndex((x, j) => j < i && x < nums[i] && all[j] === all[i] - 1);
      out.unshift(nums[i]);
    }
    return out;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = 1 + rand() % 11, want = 0;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = rand() % 20;',
    '    for (int m = 1; m < (1 << n); ++m) {',
    '      int last = -1, len = 0;',
    '      bool ok = true;',
    '      for (int i = 0; i < n; ++i) if ((m >> i) & 1) { ok = ok && a[i] > last; last = a[i]; ++len; }',
    '      if (ok) want = max(want, len);',
    '    }',
    '    vector<int> r = longestRise(a);',
    '    if ((int)r.size() != want) return 1;',
    '    size_t p = 0;',
    '    for (int x : a) if (p < r.size() && r[p] == x) ++p;',
    '    if (p != r.size()) return 1;',
    '    for (size_t i = 1; i < r.size(); ++i) if (r[i] <= r[i - 1]) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You know that the longest rise has five numbers. But which five? The table has forgotten it, unless you leave a trail.',
    uses: [
      { title: 'Way back', detail: 'A route planner stores for each place where it came from, and reads the way backwards.' },
      { title: 'Showing a choice', detail: 'People want to see the plan itself, not only how good it is.' }
    ]
  },
  story: {
    title: 'Bread crumbs',
    text: 'While you work out how long a rise ending at each number can be, also note which number came just before it. That is one small arrow back. At the end, go to the number with the longest rise and follow the arrows. You read the numbers from last to first, so turn them round.'
  },
  guessFirst: {
    question: 'The longest rise ends with $60$. Its arrow points to $41$, from there to $33$, then $22$, then $10$. What is the answer?',
    choices: ['$60, 41, 33, 22, 10$', '$10, 22, 33, 41, 60$', '$41, 60$'],
    correctIndex: 1,
    explanation: 'The arrows run backwards, so the numbers must be turned round.'
  },
  onlyOneNote: 'The faster way for the length, with a sorted row, is shown in Longest Increasing Subsequence. Here the trail back is the new thing, and it is easiest to see with the plain table.',
  approaches: [
    {
      id: 'leave-a-trail',
      name: 'Note where each rise came from',
      wasteful: null,
      idea: 'For each number, find the longest rise that ends there and remember the number before it. Then walk back from the best end.',
      hasCallStack: false,
      pseudo: [
        'procedure longestRise(nums):',
        '  n = length of nums',
        '  long = array of size n filled with 1',
        '  from = array of size n filled with -1',
        '  end = 0',
        '  for i from 1 to n - 1:',
        '    for j from 0 to i - 1:',
        '      if nums[j] < nums[i] and long[j] + 1 > long[i]:',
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
        'vector<int> longestRise(const vector<int>& nums) {',
        '    int n = nums.size();',
        '    vector<int> len(n, 1);',
        '    vector<int> from(n, -1);',
        '    int end = 0;',
        '    for (int i = 1; i < n; i++) {',
        '        for (int j = 0; j < i; j++) {',
        '            if (nums[j] < nums[i] && len[j] + 1 > len[i]) {',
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
          question: 'What must you know about each number to print the rise later?',
          answer: 'How long the best rise ending there is, and which number comes before it.',
          choices: [
            { text: 'Length and predecessor', why: 'The length finds the end, the predecessors lead back.', right: true },
            { text: 'Only the length', why: 'Several numbers can have the same length, and not all lie on one rise.' },
            { text: 'The whole rise for each number', why: 'That works but copies long lists again and again.' }
          ],
          code: ['for each number: length of the best rise ending there, and the place before it'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which two parts does the work have?',
          answer: 'Fill the table, then walk back along the trail.',
          choices: [
            { text: 'First lengths and arrows, then the way back', why: 'The end is known only when all lengths are.', right: true },
            { text: 'Print the numbers while filling the table', why: 'You do not know yet which ones will belong.' },
            { text: 'Sort the numbers first', why: 'Their order in the list is what matters.' }
          ],
          code: ['find length and predecessor for each number', 'walk back from the number with the largest length'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'When may number $j$ stand before number $i$?',
          answer: 'If it lies further left and is smaller.',
          choices: [
            { text: '`j < i` and `nums[j] < nums[i]`', why: 'Then the rise ending at $j$ can be made longer by $i$.', right: true },
            { text: 'If it is smaller, wherever it is', why: 'The order of the list must be kept.' },
            { text: 'If it is the direct neighbour', why: 'Numbers in between may be struck out.' }
          ],
          code: ['for each number i:', '  for each smaller number j before it:', '    if long[j] + 1 > long[i]: take it, and set from[i] = j', 'walk back from the number with the largest length'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do the two arrays hold at the start?',
          answer: 'Length $1$ and predecessor $-1$ for each number.',
          choices: [
            { text: '$1$ and $-1$', why: 'Each number alone is a rise, and nothing comes before it.', right: true },
            { text: '$0$ and $0$', why: 'Then every number would seem to come after the first one.' },
            { text: '$1$ and the number to the left', why: 'The left neighbour may be larger.' }
          ],
          code: ['procedure longestRise(nums):', '  n = length of nums', '  long = array of size n filled with 1', '  from = array of size n filled with -1', '  end = 0', '  for i from 1 to n - 1:', '    for j from 0 to i - 1:', '      if nums[j] < nums[i] and long[j] + 1 > long[i]:', '        long[i] = long[j] + 1', '        from[i] = j', 'walk back from the best end'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
        },
        {
          label: '5. The decision (condition)',
          question: 'When do you stop walking back?',
          answer: 'When the predecessor is $-1$.',
          choices: [
            { text: 'At a number with nothing before it', why: 'That is the first number of the rise.', right: true },
            { text: 'At the first number of the list', why: 'The rise may start later.' },
            { text: 'After $n$ steps', why: 'The rise can be shorter.' }
          ],
          code: ['procedure longestRise(nums):', '  n = length of nums', '  long = array of size n filled with 1', '  from = array of size n filled with -1', '  end = 0', '  for i from 1 to n - 1:', '    for j from 0 to i - 1:', '      if nums[j] < nums[i] and long[j] + 1 > long[i]:', '        long[i] = long[j] + 1', '        from[i] = j', '    if long[i] > long[end]:', '      end = i', '  answer = empty list', '  i = end', '  while i != -1:', '    append nums[i] to answer', '    i = from[i]', '  reverse answer', '  return answer'],
          added: [10, 11, 12, 13, 14, 15, 16, 17, 18]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why must the answer be reversed?',
          answer: 'The walk began at the last number.',
          choices: [
            { text: 'The trail runs from the end to the beginning', why: 'Turning it round gives the order of the list.', right: true },
            { text: 'Because the numbers fall', why: 'They rise once they are turned round.' },
            { text: 'It is not needed', why: 'The numbers would stand in the wrong order.' }
          ],
          code: ['procedure longestRise(nums):', '  n = length of nums', '  long = array of size n filled with 1', '  from = array of size n filled with -1', '  end = 0', '  for i from 1 to n - 1:', '    for j from 0 to i - 1:', '      if nums[j] < nums[i] and long[j] + 1 > long[i]:', '        long[i] = long[j] + 1', '        from[i] = j', '    if long[i] > long[end]:', '      end = i', '  answer = empty list', '  i = end', '  while i != -1:', '    append nums[i] to answer', '    i = from[i]', '  reverse answer', '  return answer'],
          added: [17]
        }
      ],
      generateSteps({ nums }) {
        const n = nums.length;
        const long = Array(n).fill(1);
        const from = Array(n).fill(-1);
        const steps = [];
        let asks = 0;
        let end = 0;
        let answer = [];
        const push = (o, hot = [], old = []) => steps.push({ items: [], grid: cells([['place', ...nums.map((_, i) => i)], ['number', ...nums], ['length', ...long], ['before', ...from.map((x) => (x < 0 ? '–' : x))]], hot.flatMap((i) => [[1, i + 1], [2, i + 1], [3, i + 1]]), old.map((i) => [1, i + 1])), trays: answer.length ? [tray('answer', answer)] : [], ...o });
        push({ say: 'Each number alone is a rise of length 1 with nothing before it.', pseudoLine: [1, 2, 3, 4], cppLine: [5, 6, 7, 8] });
        for (let i = 1; i < n; i++) {
          const small = nums.map((_, j) => j).filter((j) => j < i && nums[j] < nums[i]);
          if (!small.length) {
            push({ say: `Before ${nums[i]} there is no smaller number. Its length stays 1.`, pseudoLine: 6, cppLine: 10 }, [i]);
            continue;
          }
          const best = Math.max(...small.map((j) => long[j]));
          const j = small.find((x) => long[x] === best);
          const o = { say: `Smaller numbers before ${nums[i]}: ${small.map((x) => nums[x]).join(', ')}.`, pseudoLine: 6, cppLine: 10 };
          if (asks < 3 && small.length > 1) {
            asks++;
            o.ask = ask(`Rises end at ${small.map((x) => `${nums[x]} (length ${long[x]})`).join(', ')}. How long is the best rise that ends with ${nums[i]}?`, [best + 1, `Put ${nums[i]} behind the longest of them.`, true], [best, `${nums[i]} itself counts too.`], [small.length + 1, 'These numbers do not all form one rise.'], [best + 2, `Only ${nums[i]} is added.`]);
          }
          push(o, [i], small);
          long[i] = best + 1;
          from[i] = j;
          if (long[i] > long[end]) end = i;
          push({ say: `Put it behind ${nums[j]}: length ${best + 1}. Note place ${j} as the one before.`, pseudoLine: [7, 8, 9], cppLine: [11, 12, 13] }, [i], [j]);
        }
        push({ say: `The longest rise ends with ${nums[end]} and has length ${long[end]}. Walk back from there.`, pseudoLine: [10, 11], cppLine: [16, 17] }, [end]);
        for (let i = end; i !== -1; i = from[i]) {
          answer.push(nums[i]);
          push({ say: from[i] < 0 ? `${nums[i]} has nothing before it. The trail ends.` : `Note ${nums[i]} and go back to place ${from[i]}.`, pseudoLine: [12, 13, 14, 15, 16], cppLine: [20, 21, 22, 23, 24] }, [i]);
        }
        answer = [...answer].reverse();
        push({ say: `Turned round: ${answer.join(', ')}.`, pseudoLine: [17, 18], cppLine: [26, 27], result: answer });
        return steps;
      }
    }
  ],
  slips: [
    'Collecting all numbers whose length is $1$, $2$, $3$ and so on. They need not lie on one rise.',
    'Forgetting to reverse the answer.',
    'Starting the walk at the last number of the list instead of the best end.'
  ],
  quiz: [
    {
      q: 'Can two different answers both be right?',
      choices: [
        { text: 'They can', why: 'There may be several rises with the largest length.', right: true },
        { text: 'They cannot', why: 'In $[1, 5, 2, 9]$ both $1, 5, 9$ and $1, 2, 9$ are longest.' },
        { text: 'Only if numbers repeat', why: 'The example above has no repeated number.' }
      ]
    },
    {
      q: 'How much longer does the walk back take, compared with filling the table?',
      choices: [
        { text: 'Hardly any time', why: 'At most $n$ steps after about $n^2 / 2$ comparisons.', right: true },
        { text: 'Just as long', why: 'It visits each number at most once.' },
        { text: 'Twice as long', why: 'It is much shorter.' }
      ]
    },
    {
      q: 'Which other tasks can be printed with such a trail?',
      choices: [
        { text: 'Every table where each entry comes from one best earlier entry', why: 'Store which one it was, and walk back.', right: true },
        { text: 'Only tasks with rising numbers', why: 'Shortest ways and bags work the same way.' },
        { text: 'None', why: 'The trail is a general trick.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^2)$',
    timeExplain: 'Each number is compared with all numbers before it.',
    space: '$O(n)$',
    spaceExplain: 'One length and one place for each number.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/print-longest-increasing-subsequence',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/print-longest-increasing-subsequence'
  }
};
