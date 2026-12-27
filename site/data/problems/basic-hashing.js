export default {
  slug: 'basic-hashing',
  topic: 'hashing',
  title: 'Basic Hashing',
  summary: 'You get a list of numbers and some questions. For each question, say how many times that number is in the list.',
  defaultInput: { nums: [5, 2, 5, 8, 2, 5], queries: [5, 8, 3] },
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 3);
    const nums = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 6));
    const queries = [nums[Math.floor(Math.random() * n)]];
    while (queries.length < 3) {
      const q = 1 + Math.floor(Math.random() * 8);
      if (!queries.includes(q)) queries.push(q);
    }
    return { nums, queries };
  },
  expected({ nums, queries }) {
    return queries.map((q) => nums.filter((x) => x === q).length);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <algorithm>',
    'int main() {',
    '  auto check = [](const vector<int>& a, const vector<int>& q) {',
    '    vector<int> got = countEach(a, q);',
    '    if (got.size() != q.size()) return false;',
    '    for (size_t i = 0; i < q.size(); ++i)',
    '      if (got[i] != std::count(a.begin(), a.end(), q[i])) return false;',
    '    return true;',
    '  };',
    '  if (!check({}, {1, 2})) return 1;',
    '  if (!check({4}, {4, 4, 5})) return 1;',
    '  if (!check({-3, -3, 0, 1000000000}, {-3, 1000000000, 7})) return 1;',
    '  if (!check({1, 2, 3}, {})) return 1;',
    '  for (int t = 0; t < 200; ++t) {',
    '    vector<int> a(rand() % 40), q(rand() % 15);',
    '    for (int& x : a) x = rand() % 12 - 4;',
    '    for (int& x : q) x = rand() % 16 - 6;',
    '    if (!check(a, q)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Count everything once, and every "how many?" after that is a single look.',
    uses: [
      { title: 'Counting votes', detail: 'Go through the pile once, adding a mark beside each name. Nobody goes through the pile again for each candidate.' },
      { title: 'Finding repeats', detail: 'A count of $2$ or more tells you straight away that something appears twice.' }
    ]
  },
  story: {
    title: 'How a hash map finds a key so fast',
    text: 'A hash map does not search. It runs the key through a small calculation, called a hash function, which says which shelf to look on. Two keys can land on the same shelf, and then the map checks the few items there. With enough shelves that is rare, so one look takes about the same time however much is stored.'
  },
  guessFirst: {
    question: 'A list has $1{,}000$ numbers and you must answer $1{,}000$ questions of the form "how many times is this in the list?". You read the whole list again for every question. About how many looks is that, and how many if you count once first?',
    choices: [
      'About a million, against about two thousand',
      'About two thousand, against about one thousand',
      'About a million both ways'
    ],
    correctIndex: 0,
    explanation: 'Reading $1{,}000$ numbers for each of $1{,}000$ questions is $1{,}000{,}000$ looks. Counting once costs $1{,}000$, and each question then costs one look, so $2{,}000$ in all.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'scan-each-time',
      name: 'Read the list for each question',
      wasteful: null,
      idea: 'For each question, walk through the whole list and count the matches.',
      hasCallStack: false,
      pseudo: [
        'answer = empty list',
        'for each q in queries:',
        '  times = 0',
        '  for each x in nums:',
        '    if x == q:',
        '      times = times + 1',
        '  append times to answer',
        'return answer'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> countEach(const vector<int>& nums, const vector<int>& queries) {',
        '    vector<int> answer;',
        '    for (int q : queries) {',
        '        int times = 0;',
        '        for (int x : nums) {',
        '            if (x == q) {',
        '                times++;',
        '            }',
        '        }',
        '        answer.push_back(times);',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Someone asks how many red cards are in a shuffled pack. You have made no notes. What do you do?',
          answer: 'Go through the whole pack and count the red ones.',
          choices: [
            { text: 'Go through every card and count', why: 'A red card could be anywhere, so every card has to be seen.', right: true },
            { text: 'Stop at the first red card', why: 'That tells you there is one, not how many.' },
            { text: 'Count the first half and double it', why: 'The halves need not hold the same number of red cards.' }
          ],
          code: ['for each question, read the whole list and count the matches'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'There are $3$ questions and $6$ numbers. How are the two loops arranged?',
          answer: 'The questions are the outer loop. For each one, the inner loop reads all the numbers.',
          choices: [
            { text: 'For each question, go through all the numbers', why: 'Each question needs its own full count.', right: true },
            { text: 'One loop through both lists side by side', why: 'Question $1$ has to look at every number, not only number $1$.' },
            { text: 'Go through the numbers once, for the first question only', why: 'The other questions would never be answered.' }
          ],
          code: ['for each q in queries:', '  for each x in nums:', '    compare x with q'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The question is $5$ and the number in front of you is $5$. What changes?',
          answer: 'The count for this question goes up by $1$.',
          choices: [
            { text: 'The count goes up by $1$', why: 'You have met one more copy.', right: true },
            { text: 'The count goes up by $5$', why: 'You are counting copies, not adding values.' },
            { text: 'The answer is written down at once', why: 'More copies may come later in the list.' }
          ],
          code: ['for each q in queries:', '  for each x in nums:', '    if x == q:', '      times = times + 1'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'You finish the first question and start the second. What must happen to `times`?',
          answer: 'It goes back to $0$, so the copies of the last number are not counted again.',
          choices: [
            { text: 'It starts again from $0$', why: 'Each question has its own count.', right: true },
            { text: 'It carries on from where it was', why: 'The second answer would include the first one.' },
            { text: 'It is set to the length of the list', why: 'Nothing has been counted yet for this question.' }
          ],
          code: ['for each q in queries:', '  times = 0', '  for each x in nums:', '    if x == q:', '      times = times + 1'],
          added: [1]
        },
        {
          label: '5. The decision (condition)',
          question: 'When is it safe to write `times` into the answer?',
          answer: 'After the inner loop, when every number has been seen.',
          choices: [
            { text: 'After the whole list has been read', why: 'Only then can no further copy turn up.', right: true },
            { text: 'Each time a match is found', why: 'You would write several half-finished counts.' },
            { text: 'Before the inner loop', why: 'It would always be $0$.' }
          ],
          code: ['answer = empty list', 'for each q in queries:', '  times = 0', '  for each x in nums:', '    if x == q:', '      times = times + 1', '  append times to answer'],
          added: [0, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The question is $3$, and $3$ is nowhere in the list. What should the answer be?',
          answer: '$0$. The count never moves from where it started, so nothing special is needed.',
          choices: [
            { text: '$0$', why: 'It appears zero times, and that is a proper answer.', right: true },
            { text: '$-1$', why: 'That would mean "not found" in a search. Here you are counting.' },
            { text: 'Leave the question out', why: 'Then the answers would no longer line up with the questions.' }
          ],
          code: ['answer = empty list', 'for each q in queries:', '  times = 0', '  for each x in nums:', '    if x == q:', '      times = times + 1', '  append times to answer', 'return answer'],
          added: [7]
        }
      ],
      generateSteps({ nums, queries }) {
        const items = nums.map((val, id) => ({ id, val }));
        const answer = [];
        const steps = [];
        let qi = -1;
        const push = (o) => steps.push({
          items: items.map((it) => ({ ...it })),
          trays: [
            { label: 'queries', items: queries.map((val, id) => ({ id: `q${id}`, val })), active: qi >= 0 ? [qi] : [] },
            { label: 'answer', items: answer.map((val, id) => ({ id: `a${id}`, val })), active: [] }
          ],
          ...o
        });
        let asks = 0;
        push({ say: `Answer ${queries.length} questions about these ${nums.length} numbers. No notes are kept.`, vars: { n: nums.length }, pseudoLine: 0, cppLine: 4 });
        for (let k = 0; k < queries.length; k++) {
          const q = queries[k];
          qi = k;
          let times = 0;
          push({ say: `The question is ${q}. Start counting from 0.`, vars: { q, times }, pseudoLine: [1, 2], cppLine: [5, 6] });
          for (let i = 0; i < nums.length; i++) {
            const hit = nums[i] === q;
            if (asks < 2 && i > 0 && (hit || asks === 0)) {
              asks++;
              push({
                say: `Position ${i} holds ${nums[i]}. The count so far is ${times}.`,
                ask: {
                  q: `You are counting copies of ${q} and the next number is ${nums[i]}. What will the count be after it?`,
                  choices: [
                    { text: `${times + 1}`, why: hit ? 'It is a match, so add one.' : `${nums[i]} is not ${q}, so nothing is added.`, right: hit },
                    { text: `${times}`, why: hit ? `${nums[i]} matches, so the count must go up.` : `${nums[i]} is not ${q}, so the count stays.`, right: !hit },
                    { text: 'Back to 0', why: 'The count restarts only when a new question starts.' }
                  ]
                },
                vars: { q, times }, pseudoLine: 3, cppLine: 7, active: [i], pointers: { x: i }
              });
            }
            if (hit) times++;
            push({
              say: hit ? `${nums[i]} matches. The count is now ${times}.` : `${nums[i]} is not ${q}. Move on.`,
              vars: { q, times }, pseudoLine: hit ? [4, 5] : 4, cppLine: hit ? [8, 9] : 8, active: [i], compare: [i], pointers: { x: i }
            });
          }
          answer.push(times);
          push({ say: `The whole list has been read. ${q} appears ${times} time${times === 1 ? '' : 's'}.`, vars: { q, times }, pseudoLine: 6, cppLine: 12 });
        }
        qi = -1;
        push({ say: `Every question is answered: [${answer.join(', ')}]. The list was read ${queries.length} times.`, vars: { n: nums.length }, pseudoLine: 7, cppLine: 14, result: [...answer] });
        return steps;
      }
    },
    {
      id: 'hash-map',
      name: 'Count once with a hash map',
      wasteful: 'The same list is read again for every question, although it never changes.',
      idea: 'Walk through the list once and keep a count for every number in a hash map. Then each question is one look in the map.',
      hasCallStack: false,
      pseudo: [
        'freq = empty map',
        'for each x in nums:',
        '  freq[x] = freq[x] + 1',
        'answer = empty list',
        'for each q in queries:',
        '  times = 0',
        '  if q is in freq:',
        '    times = freq[q]',
        '  append times to answer',
        'return answer'
      ],
      cpp: [
        '#include <vector>',
        '#include <unordered_map>',
        'using namespace std;',
        '',
        'vector<int> countEach(const vector<int>& nums, const vector<int>& queries) {',
        '    unordered_map<int, int> freq;',
        '    for (int x : nums) {',
        '        freq[x]++;',
        '    }',
        '    vector<int> answer;',
        '    for (int q : queries) {',
        '        int times = 0;',
        '        if (freq.count(q)) {',
        '            times = freq[q];',
        '        }',
        '        answer.push_back(times);',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You will be asked about $1{,}000$ different numbers from the same list. What would you prepare first?',
          answer: 'One table with the count of every number. Then each question is one look.',
          choices: [
            { text: 'A table of counts, made in one walk', why: 'The list never changes, so its counts can be worked out once and reused.', right: true },
            { text: 'A copy of the list', why: 'A copy is just as slow to read as the original.' },
            { text: 'The answer to the first question only', why: 'The other questions are about other numbers.' }
          ],
          code: ['count every number once, then look the answers up'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'There are two loops here as well. Why is this not slow like before?',
          answer: 'They come one after the other, not one inside the other. $6$ numbers and $3$ questions cost $6 + 3$ steps, not $6 \\times 3$.',
          choices: [
            { text: 'One loop runs after the other', why: 'The costs are added, not multiplied.', right: true },
            { text: 'The second loop never runs', why: 'It runs once for every question.' },
            { text: 'Both loops stop at the first match', why: 'The counting loop has to see every number.' }
          ],
          code: ['for each x in nums:', '  note x in the table', 'for each q in queries:', '  read q from the table'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The table says $5$ was seen twice, and here comes another $5$. What do you write?',
          answer: '`freq[5]` goes from $2$ to $3$.',
          choices: [
            { text: 'Change the count for $5$ to $3$', why: 'The key is the number, and the value beside it is how often it came.', right: true },
            { text: 'Add a second line for $5$', why: 'A map holds each key once.' },
            { text: 'Set the count for $5$ to $1$', why: 'That forgets the two earlier copies.' }
          ],
          code: ['for each x in nums:', '  freq[x] = freq[x] + 1', 'for each q in queries:', '  read q from freq'],
          added: [1, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'The numbers can be as large as $1{,}000{,}000{,}000$. Why use a map and not a plain array with one slot per value?',
          answer: 'An array would need a billion slots. A map stores only the numbers that really appear.',
          choices: [
            { text: 'A map stores only the values that appear', why: 'Six numbers need at most six entries, however large they are.', right: true },
            { text: 'An array cannot hold counts', why: 'It can, and for small values it is a fine choice.' },
            { text: 'A map keeps the list in its order', why: 'An `unordered_map` keeps no order at all.' }
          ],
          code: ['freq = empty map', 'for each x in nums:', '  freq[x] = freq[x] + 1', 'answer = empty list', 'for each q in queries:', '  read q from freq'],
          added: [0, 3]
        },
        {
          label: '5. The decision (condition)',
          question: 'A question asks about $3$, which has no entry in the map. How do you handle it?',
          answer: 'Check whether the key is there. If it is not, the answer stays $0$.',
          choices: [
            { text: 'Check for the key first, and use $0$ if it is missing', why: 'A missing key means the number was never seen.', right: true },
            { text: 'Read the list again to be sure', why: 'The walk saw every number, so a missing key is already proof.' },
            { text: 'Use the count of the nearest key', why: 'Another number says nothing about $3$.' }
          ],
          code: ['freq = empty map', 'for each x in nums:', '  freq[x] = freq[x] + 1', 'answer = empty list', 'for each q in queries:', '  times = 0', '  if q is in freq:', '    times = freq[q]', '  append times to answer'],
          added: [5, 6, 7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'In C++, `freq[3]` on a map without a $3$ gives $0$. Why check with `count` at all?',
          answer: 'Because `freq[3]` also adds the key $3$ to the map. The answer is right, but the map grows with every missing question.',
          choices: [
            { text: 'Reading with `[ ]` quietly adds the key', why: 'The map would fill up with numbers that were never in the list.', right: true },
            { text: '`freq[3]` stops the program', why: 'On a map it creates the entry with $0$. Reading outside a `vector` is the dangerous one.' },
            { text: '`freq[3]` gives a random value', why: 'A new entry for an `int` starts at $0$.' }
          ],
          code: ['freq = empty map', 'for each x in nums:', '  freq[x] = freq[x] + 1', 'answer = empty list', 'for each q in queries:', '  times = 0', '  if q is in freq:', '    times = freq[q]', '  append times to answer', 'return answer'],
          added: [9]
        }
      ],
      generateSteps({ nums, queries }) {
        const items = nums.map((val, id) => ({ id, val }));
        const freq = new Map();
        const answer = [];
        const steps = [];
        const keys = () => [...freq.keys()];
        const push = ({ key, qi = -1, ...o }) => steps.push({
          items: items.map((it) => ({ ...it })),
          trays: [
            { label: 'freq (number: count)', items: keys().map((k) => ({ id: `k${k}`, val: `${k}: ${freq.get(k)}` })), active: key !== undefined && freq.has(key) ? [keys().indexOf(key)] : [] },
            { label: 'queries', items: queries.map((val, id) => ({ id: `q${id}`, val })), active: qi >= 0 ? [qi] : [] },
            { label: 'answer', items: answer.map((val, id) => ({ id: `a${id}`, val })), active: [] }
          ],
          ...o
        });
        let asks = 0;
        const seen = (i) => Array.from({ length: i }, (_, k) => k);
        push({ say: 'Start with an empty map. Walk through the numbers once and count each one.', vars: { n: nums.length }, pseudoLine: 0, cppLine: 5 });
        nums.forEach((x, i) => {
          const old = freq.get(x) || 0;
          if (asks < 2 && ((asks === 0 && i === 1) || (old > 0 && i > 1))) {
            asks++;
            push({
              key: x,
              say: `Position ${i} holds ${x}. Look at the freq row.`,
              ask: {
                q: `The next number is ${x}. What should the map say about ${x} afterwards?`,
                choices: [
                  { text: `${x}: 1`, why: old ? `${x} was already counted ${old} time${old === 1 ? '' : 's'}, and that must not be lost.` : `This is the first ${x}, so its count is 1.`, right: old === 0 },
                  { text: `${x}: ${old + 2 - (old ? 1 : 0)}`, why: old ? `One more copy on top of ${old}.` : `Only one ${x} has gone past so far.`, right: old > 0 },
                  { text: 'Nothing new', why: `Every number is counted, so the entry for ${x} has to change.` }
                ]
              },
              vars: { x }, pseudoLine: 1, cppLine: 6, active: [i], sorted: seen(i), pointers: { x: i }
            });
          }
          freq.set(x, old + 1);
          push({ key: x, say: old ? `${x} is already in the map. Its count goes from ${old} to ${old + 1}.` : `${x} is new. Its count becomes 1.`, vars: { x }, pseudoLine: 2, cppLine: 7, active: [i], sorted: seen(i), pointers: { x: i } });
        });
        push({ say: 'Every number is counted. The list is not needed any more.', vars: { n: nums.length }, pseudoLine: 3, cppLine: 9, sorted: seen(nums.length) });
        queries.forEach((q, k) => {
          const has = freq.has(q);
          const times = freq.get(q) || 0;
          answer.push(times);
          push({ key: q, qi: k, say: has ? `The question is ${q}. One look in the map gives ${times}.` : `The question is ${q}. It has no entry, so it was never seen. The answer is 0.`, vars: { q, times }, pseudoLine: has ? [6, 7, 8] : [5, 6, 8], cppLine: has ? [12, 13, 15] : [11, 12, 15], sorted: seen(nums.length) });
        });
        push({ say: `Done: [${answer.join(', ')}]. The list was read only once.`, vars: { n: nums.length }, pseudoLine: 9, cppLine: 17, sorted: seen(nums.length), result: [...answer] });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting to set the count back to $0$ for the next question.',
    'Reading a map with `[ ]` just to check. In C++ that adds the key.',
    'Using a plain array with one slot per value when the values can be huge or negative.'
  ],
  quiz: [
    {
      q: 'The list is [4, 4, 7] and the map has been built. How many entries does it hold?',
      choices: [
        { text: '$2$', why: 'One entry for 4 with count 2, and one for 7 with count 1.', right: true },
        { text: '$3$', why: 'The two 4s share one entry.' },
        { text: '$7$', why: 'The map has one entry per different number, not one per value up to 7.' }
      ]
    },
    {
      q: 'The list is empty and you are asked about $9$. What is the answer?',
      choices: [
        { text: '$0$', why: 'Nothing was counted, so 9 was seen zero times.', right: true },
        { text: 'There is no answer', why: 'Zero is a perfectly good count.' },
        { text: '$1$', why: 'Asking about 9 does not put it in the list.' }
      ]
    },
    {
      q: 'You have $100$ numbers and only one question. How much does the map save?',
      choices: [
        { text: 'Nothing much', why: 'Both ways read the list once. The map pays off when there are many questions.', right: true },
        { text: 'It is $100$ times faster', why: 'Building the map already takes 100 steps.' },
        { text: 'It avoids reading the list', why: 'The counts have to come from somewhere.' }
      ]
    }
  ],
  cost: {
    time: '$O(n + q)$ average',
    timeExplain: 'With $n$ numbers and $q$ questions, the map takes $n$ quick updates and $q$ quick looks. Reading the list for every question takes $O(n \\times q)$.',
    space: '$O(n)$',
    spaceExplain: 'The map holds one entry for each different number, at most $n$.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/basic-hashing',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/hashing/hashing-data-structures'
  }
};
