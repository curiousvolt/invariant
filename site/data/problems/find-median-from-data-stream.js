export default {
  slug: 'find-median-from-data-stream',
  topic: 'heaps',
  title: 'Find Median from Data Stream',
  summary: 'Numbers arrive one at a time. After each one, give the median of all numbers so far: the middle one when they are sorted, or the mean of the two middle ones if their number is even.',
  defaultInput: { nums: [5, 2, 8, 3, 9, 4] },
  extraInputs: [{ nums: [7] }, { nums: [1, 2] }, { nums: [4, 4, 4] }],
  makeInput() {
    return { nums: Array.from({ length: 5 + Math.floor(Math.random() * 2) }, () => 1 + Math.floor(Math.random() * 20)) };
  },
  expected({ nums }) {
    // sort everything seen so far afresh each time
    return nums.map((_, i) => {
      const s = nums.slice(0, i + 1).sort((a, b) => a - b);
      return (s[Math.floor(i / 2)] + s[Math.ceil(i / 2)]) / 2;
    });
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <algorithm>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    vector<double> out;',
    '    for (size_t i = 0; i < a.size(); ++i) {',
    '      vector<int> s(a.begin(), a.begin() + i + 1);',
    '      sort(s.begin(), s.end());',
    '      out.push_back((static_cast<double>(s[i / 2]) + static_cast<double>(s[(i + 1) / 2])) / 2);',
    '    }',
    '    return out;',
    '  };',
    '  vector<vector<int>> fixed = {{7}, {1, 2}, {-1, -2, -3}, {5, 5, 5, 5}, {2000000000, 2000000000, 1}, {1, 2, 3, 4, 5, 6}, {6, 5, 4, 3, 2, 1}};',
    '  for (auto& a : fixed) if (medians(a) != ref(a)) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a(1 + rand() % 25);',
    '    for (int& x : a) x = rand() % 60 - 30;',
    '    if (medians(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You do not have to keep everything sorted. It is enough to know what lies right at the border between the two halves.',
    uses: [
      { title: 'Typical values', detail: 'The median waiting time or house price is not spoiled by a few extreme ones. It has to stay up to date as data comes in.' },
      { title: 'Watching servers', detail: 'A sudden rise of the median answer time shows trouble, long before anyone calls.' }
    ]
  },
  story: {
    title: 'Two halves, two doors',
    text: 'Split the numbers into a small half and a large half. The median lies at the border: it is the largest of the small half, or it lies between that and the smallest of the large half. So you need two numbers at hand, and each of them is the top of a heap: a max-heap for the small half and a min-heap for the large half. The two tops face each other like two doors.'
  },
  guessFirst: {
    question: 'The numbers so far are $3, 10, 4, 100$. What is the median?',
    choices: ['$7$', '$10$', '$29.25$'],
    correctIndex: 0,
    explanation: 'Sorted they are $3, 4, 10, 100$. The two in the middle are $4$ and $10$, and their mean is $7$. The $100$ pulls the mean of all four up to $29.25$, but not the median.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'sorted-list',
      name: 'Keep a sorted list',
      wasteful: null,
      idea: 'Keep all numbers in order. Move each new one to the left until it is in place. Then the median is in the middle of the list.',
      hasCallStack: false,
      pseudo: [
        'procedure medians(nums):',
        '  kept = empty list',
        '  answer = empty list',
        '  for each x in nums:',
        '    append x to kept',
        '    i = length of kept - 1',
        '    while i > 0 and kept[i - 1] > kept[i]:',
        '      swap kept[i - 1] and kept[i]',
        '      i = i - 1',
        '    n = length of kept',
        '    if n % 2 == 1:',
        '      append kept[n / 2] to answer',
        '    else:',
        '      append kept[n / 2 - 1] * 0.5 + kept[n / 2] * 0.5 to answer',
        '  return answer'
      ],
      cpp: [
        '#include <vector>',
        '#include <utility>',
        'using namespace std;',
        '',
        'vector<double> medians(vector<int> nums) {',
        '    vector<int> kept;',
        '    vector<double> answer;',
        '    for (int x : nums) {',
        '        kept.push_back(x);',
        '        int i = static_cast<int>(kept.size()) - 1;',
        '        while (i > 0 && kept[i - 1] > kept[i]) {',
        '            swap(kept[i - 1], kept[i]);',
        '            i--;',
        '        }',
        '        int n = static_cast<int>(kept.size());',
        '        if (n % 2 == 1) {',
        '            answer.push_back(kept[n / 2]);',
        '        } else {',
        '            answer.push_back(kept[n / 2 - 1] * 0.5 + kept[n / 2] * 0.5);',
        '        }',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You hold playing cards in order and draw one more. What do you do with it?',
          answer: 'Slide it from one end to its place. The other cards stay in order.',
          choices: [
            { text: 'Slide it to its place among the others', why: 'All the rest is in order already.', right: true },
            { text: 'Shuffle and sort all cards again', why: 'That throws away the order you had.' },
            { text: 'Put it at the end', why: 'Then the cards are no longer in order, and the middle is wrong.' }
          ],
          code: ['keep the numbers in order; the median is in the middle'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What do you do for each number that arrives?',
          answer: 'Put it into its place and note the median.',
          choices: [
            { text: 'Put it in its place, then note the median', why: 'An answer is wanted after every single number.', right: true },
            { text: 'Put it in its place, and note the median at the very end', why: 'The numbers keep coming, and each time an answer is wanted.' },
            { text: 'Note the median, then put it in its place', why: 'Then the newest number would be missing.' }
          ],
          code: ['for each x in nums:', '  put x in its place in kept', '  append the median to answer'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The new number stands at the end of the sorted list. When does it move one place to the left?',
          answer: 'As long as the number before it is larger.',
          choices: [
            { text: 'While the number before it is larger', why: 'As soon as it is not, everything is in order.', right: true },
            { text: 'Until it is at the front', why: 'It belongs there only if it is the smallest.' },
            { text: 'Exactly half the length of the list', why: 'Its place depends on its value.' }
          ],
          code: ['for each x in nums:', '  append x to kept', '  while the number before x is larger: swap them', '  append the median to answer'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you have to keep, although the median is only one number?',
          answer: 'All numbers so far. Any of them can come into the middle later.',
          choices: [
            { text: 'All numbers so far, in order', why: 'New numbers shift the middle, and then a neighbour is needed.', right: true },
            { text: 'Only the last median', why: 'The next median cannot be worked out from it alone.' },
            { text: 'The sum and how many there are', why: 'That gives the mean, not the median.' }
          ],
          code: ['kept = empty list', 'answer = empty list', 'for each x in nums:', '  append x to kept', '  i = length of kept - 1', '  while i > 0 and kept[i - 1] > kept[i]:', '    swap kept[i - 1] and kept[i]', '    i = i - 1', '  append the median of kept to answer', 'return answer'],
          added: [0, 1, 4, 5, 6, 7, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'The list has $6$ numbers, at positions $0$ to $5$. Which ones are in the middle?',
          answer: 'Positions $2$ and $3$, which are $6 / 2 - 1$ and $6 / 2$.',
          choices: [
            { text: 'Positions $2$ and $3$', why: 'Two numbers lie before them and two after.', right: true },
            { text: 'Positions $3$ and $4$', why: 'Three lie before them and only one after.' },
            { text: 'Only position $3$', why: 'With an even length there is no single middle one.' }
          ],
          code: ['kept = empty list', 'answer = empty list', 'for each x in nums:', '  append x to kept and slide it to its place', '  n = length of kept', '  if n % 2 == 1:', '    append kept[n / 2] to answer', '  else:', '    append kept[n / 2 - 1] * 0.5 + kept[n / 2] * 0.5 to answer', 'return answer'],
          added: [4, 5, 6, 7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why multiply by $0.5$ and not divide by $2$?',
          answer: 'With whole numbers, C++ cuts off the rest: `5 / 2` gives $2$. But `5 * 0.5` gives $2.5$.',
          choices: [
            { text: 'So that a half is not cut off', why: 'The mean of $2$ and $5$ is $3.5$, not $3$.', right: true },
            { text: 'It is faster', why: 'The speed is about the same.' },
            { text: 'So that the result is rounded up', why: 'Nothing is rounded. The exact half is kept.' }
          ],
          code: ['procedure medians(nums):', '  kept = empty list', '  answer = empty list', '  for each x in nums:', '    append x to kept', '    i = length of kept - 1', '    while i > 0 and kept[i - 1] > kept[i]:', '      swap kept[i - 1] and kept[i]', '      i = i - 1', '    n = length of kept', '    if n % 2 == 1:', '      append kept[n / 2] to answer', '    else:', '      append kept[n / 2 - 1] * 0.5 + kept[n / 2] * 0.5 to answer', '  return answer'],
          added: [4, 5, 6, 7, 8]
        }
      ],
      generateSteps({ nums }) {
        const kept = [];
        const answer = [];
        const steps = [];
        let asks = 0;
        const push = (o, active = [], found = []) => steps.push({
          items: kept.map((x) => ({ ...x })),
          active,
          found,
          trays: [{ label: 'medians', items: answer.map((v, i) => ({ id: `m${i}`, val: v })), active: [] }],
          ...o
        });
        push({ say: 'No number has come yet.', vars: { n: 0 }, pseudoLine: [1, 2], cppLine: [5, 6] });
        nums.forEach((val, id) => {
          kept.push({ id, val });
          let i = kept.length - 1;
          while (i > 0 && kept[i - 1].val > kept[i].val) {
            [kept[i - 1], kept[i]] = [kept[i], kept[i - 1]];
            i--;
          }
          const n = kept.length;
          const moved = i < n - 1;
          push({ say: moved ? `${val} comes and slides left to position ${i}.` : `${val} comes and stays at the end.`, vars: { n, i }, pseudoLine: moved ? [4, 5, 6, 7, 8] : [4, 5, 6], cppLine: moved ? [8, 9, 10, 11, 12] : [8, 9, 10] }, [i]);
          const mid = n >> 1;
          const odd = n % 2 === 1;
          const med = odd ? kept[mid].val : (kept[mid - 1].val + kept[mid].val) / 2;
          if (n >= 3 && asks < 3) {
            const pool = odd
              ? [(kept[mid - 1].val + kept[mid].val) / 2, kept[mid + 1].val, kept[mid - 1].val, kept[0].val - 1, kept[0].val - 2]
              : [kept[mid].val, kept[mid - 1].val, kept[mid + 1].val, kept[0].val - 1, kept[0].val - 2];
            const wrong = pool.filter((v, k) => v !== med && pool.indexOf(v) === k).slice(0, 2);
            asks++;
            push({
              say: `Now ${n} numbers are in order.`,
              ask: { q: `The sorted list is ${kept.map((x) => x.val).join(', ')}. What is the median?`, choices: [
                { text: `${med}`, why: odd ? `Position ${mid} has as many numbers before it as after it.` : `It is the mean of ${kept[mid - 1].val} and ${kept[mid].val}, the two in the middle.`, right: true },
                ...wrong.map((v) => ({ text: `${v}`, why: odd ? `There are ${n} numbers, an odd count. Take the single one in the middle.` : `There are ${n} numbers, an even count. Take the mean of the two in the middle.` }))
              ] },
              vars: { n }, pseudoLine: [9, 10], cppLine: [14, 15]
            });
          }
          answer.push(med);
          push({ say: odd ? `The middle one is ${med}.` : `The mean of ${kept[mid - 1].val} and ${kept[mid].val} is ${med}.`, vars: { n }, pseudoLine: odd ? [9, 10, 11] : [9, 12, 13], cppLine: odd ? [14, 15, 16] : [14, 17, 18] }, [], odd ? [mid] : [mid - 1, mid]);
        });
        push({ say: `The medians are ${answer.join(', ')}.`, vars: { n: kept.length }, pseudoLine: 14, cppLine: 21, result: [...answer] });
        return steps;
      }
    },
    {
      id: 'two-heaps',
      name: 'Two heaps',
      wasteful: 'A new number can move past all the others to reach its place. For the median, only the numbers next to the middle matter.',
      idea: 'A max-heap `low` holds the smaller half and a min-heap `high` the larger half. Each new number goes through both, so that it ends up on the right side. `low` may hold one more than `high`. The median is at the tops.',
      hasCallStack: false,
      pseudo: [
        'procedure medians(nums):',
        '  low = empty max-heap',
        '  high = empty min-heap',
        '  answer = empty list',
        '  for each x in nums:',
        '    push x onto low',
        '    push the largest of low onto high',
        '    pop the largest from low',
        '    if size of high > size of low:',
        '      push the smallest of high onto low',
        '      pop the smallest from high',
        '    if size of low > size of high:',
        '      append the largest of low to answer',
        '    else:',
        '      append (largest of low) * 0.5 + (smallest of high) * 0.5 to answer',
        '  return answer'
      ],
      cpp: [
        '#include <vector>',
        '#include <queue>',
        'using namespace std;',
        '',
        'vector<double> medians(vector<int> nums) {',
        '    priority_queue<int> low;',
        '    priority_queue<int, vector<int>, greater<int>> high;',
        '    vector<double> answer;',
        '    for (int x : nums) {',
        '        low.push(x);',
        '        high.push(low.top());',
        '        low.pop();',
        '        if (high.size() > low.size()) {',
        '            low.push(high.top());',
        '            high.pop();',
        '        }',
        '        if (low.size() > high.size()) {',
        '            answer.push_back(low.top());',
        '        } else {',
        '            answer.push_back(low.top() * 0.5 + high.top() * 0.5);',
        '        }',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Children stand in two groups, the shorter half and the taller half. You want to know who is in the middle. Whom do you look at?',
          answer: 'The tallest of the shorter half and the shortest of the taller half.',
          choices: [
            { text: 'The tallest of the shorter half and the shortest of the taller half', why: 'They stand right at the border. The order inside the groups does not matter.', right: true },
            { text: 'The middle child of each group', why: 'Those are a quarter of the way from each end.' },
            { text: 'The shortest and the tallest of all', why: 'They are at the ends, not in the middle.' }
          ],
          code: ['keep a smaller half and a larger half; the median lies at the border'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What must be true of the two halves after every new number?',
          answer: 'Nothing in the smaller half is larger than anything in the other one, and the sizes differ by at most one.',
          choices: [
            { text: 'The halves are in order, and about the same size', why: 'Only then is the border in the middle.', right: true },
            { text: 'Each half is sorted inside', why: 'That is more than needed. The two tops are enough.' },
            { text: 'Both halves have the same sum', why: 'The median is about how many numbers there are, not about their sum.' }
          ],
          code: ['for each x in nums:', '  put x into the right half', '  make the halves the same size again', '  append the median to answer'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You put $x$ into `low` first, without looking at its size. Which number do you then hand over to `high`?',
          answer: 'The largest of `low`. It may be $x$ or another one, and in both cases the halves are in order.',
          choices: [
            { text: 'The largest of `low`', why: 'It is the only one that could be too large for the smaller half.', right: true },
            { text: '$x$ itself, in every case', why: '$x$ may be small. Then it belongs into `low`.' },
            { text: 'The smallest of `low`', why: 'It belongs into the smaller half more than any other.' }
          ],
          code: ['for each x in nums:', '  put x into low', '  move the largest of low to high', '  make the halves the same size again', '  append the median to answer'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which kind of heap does each half need?',
          answer: 'The smaller half a max-heap, the larger half a min-heap. So the tops are at the border.',
          choices: [
            { text: '`low` a max-heap, `high` a min-heap', why: 'You need the largest of the small and the smallest of the large.', right: true },
            { text: '`low` a min-heap, `high` a max-heap', why: 'The tops would be the two extreme numbers, far from the middle.' },
            { text: 'Both a min-heap', why: 'Then you could not reach the largest of the smaller half.' }
          ],
          code: ['low = empty max-heap', 'high = empty min-heap', 'answer = empty list', 'for each x in nums:', '  push x onto low', '  push the largest of low onto high', '  pop the largest from low', '  make the halves the same size again', '  append the median to answer', 'return answer'],
          added: [0, 1, 2, 4, 5, 6, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'After an odd count of numbers, `low` holds one more than `high`. Where is the median?',
          answer: 'At the top of `low`. It has equally many numbers on both sides.',
          choices: [
            { text: 'It is the top of `low`', why: 'The extra number in `low` is the one in the middle.', right: true },
            { text: 'It is the top of `high`', why: 'Too many numbers would lie below it.' },
            { text: 'It is the mean of both tops', why: 'That is for an even count.' }
          ],
          code: ['low, high and answer start empty', 'for each x in nums:', '  push x onto low, then move the largest of low to high', '  if size of high > size of low:', '    push the smallest of high onto low', '    pop the smallest from high', '  if size of low > size of high:', '    append the largest of low to answer', '  else:', '    append (largest of low) * 0.5 + (smallest of high) * 0.5 to answer', 'return answer'],
          added: [3, 4, 5, 6, 7, 8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The very first number arrives. Where does it end up?',
          answer: 'In `low`. It goes to `high`, and because `high` is now larger, it comes back.',
          choices: [
            { text: 'In `low`', why: '`low` may hold one more, `high` may not.', right: true },
            { text: 'In `high`', why: 'It is there only for a moment. Then the sizes are evened out.' },
            { text: 'In both', why: 'A number that is pushed onto one is popped from the other.' }
          ],
          code: ['procedure medians(nums):', '  low = empty max-heap', '  high = empty min-heap', '  answer = empty list', '  for each x in nums:', '    push x onto low', '    push the largest of low onto high', '    pop the largest from low', '    if size of high > size of low:', '      push the smallest of high onto low', '      pop the smallest from high', '    if size of low > size of high:', '      append the largest of low to answer', '    else:', '      append (largest of low) * 0.5 + (smallest of high) * 0.5 to answer', '  return answer'],
          added: [1, 2, 3, 5, 6, 7]
        }
      ],
      generateSteps({ nums }) {
        const low = []; // largest first
        const high = []; // smallest first
        const arr = nums.map((val, id) => ({ id, val }));
        const answer = [];
        const steps = [];
        let asks = 0;
        const push = (o, i = -1, hot = [[], []]) => steps.push({
          items: arr.map((x) => ({ ...x })),
          active: i < 0 ? [] : [i],
          trays: [
            { label: 'low: smaller half, largest first', items: low.map((x) => ({ id: `n${x.id}`, val: x.val })), active: hot[0] },
            { label: 'high: larger half, smallest first', items: high.map((x) => ({ id: `n${x.id}`, val: x.val })), active: hot[1] },
            { label: 'medians', items: answer.map((v, k) => ({ id: `m${k}`, val: v })), active: [] }
          ],
          ...o
        });
        const intoLow = (x) => { low.push(x); low.sort((a, b) => b.val - a.val || a.id - b.id); };
        const intoHigh = (x) => { high.push(x); high.sort((a, b) => a.val - b.val || a.id - b.id); };
        push({ say: 'Both halves are empty.', vars: { low: 0, high: 0 }, pseudoLine: [1, 2, 3], cppLine: [5, 6, 7] });
        arr.forEach((x, i) => {
          intoLow(x);
          const m = low.shift();
          intoHigh(m);
          push({ say: `Push ${x.val} onto low. The largest there is ${m.val === x.val ? (i ? 'this number itself' : x.val) : m.val}. Move it to high.`, vars: { low: low.length, high: high.length }, pseudoLine: [5, 6, 7], cppLine: [9, 10, 11] }, i, [[], [high.indexOf(m)]]);
          if (high.length > low.length) {
            const b = high.shift();
            intoLow(b);
            push({ say: `high holds more than low. Move its smallest, ${b.val}, back to low.`, vars: { low: low.length, high: high.length }, pseudoLine: [8, 9, 10], cppLine: [12, 13, 14] }, i, [[low.indexOf(b)], []]);
          }
          const odd = low.length > high.length;
          const med = odd ? low[0].val : (low[0].val + high[0].val) / 2;
          if (i >= 1 && asks < 3) {
            const a = low[0].val;
            const b = high[0].val;
            const pool = odd ? [(a + b) / 2, b, a - 1, a - 2] : [a, b, b + 1, b + 2];
            const wrong = pool.filter((v, k) => v !== med && pool.indexOf(v) === k).slice(0, 2);
            asks++;
            push({
              say: `low holds ${low.length} and high holds ${high.length}. The tops are ${a} and ${b}.`,
              ask: { q: `low has ${low.length} number${low.length === 1 ? '' : 's'} with ${a} on top, and high has ${high.length} with ${b} on top. What is the median?`, choices: [
                { text: `${med}`, why: odd ? 'low holds one more, so its top is the one in the middle.' : 'Both halves are the same size, so take the mean of the tops.', right: true },
                ...wrong.map((v) => ({ text: `${v}`, why: odd ? 'low holds one more than high. The number in the middle is the top of low.' : 'With equal halves the median is the mean of the two tops.' }))
              ] },
              vars: { low: low.length, high: high.length }, pseudoLine: 11, cppLine: 16
            }, i, [[0], [0]]);
          }
          answer.push(med);
          push({ say: odd ? `low holds one more. The median is its top, ${med}.` : `The halves are the same size. The median is the mean of ${low[0].val} and ${high[0].val}: ${med}.`, vars: { low: low.length, high: high.length }, pseudoLine: odd ? [11, 12] : [11, 13, 14], cppLine: odd ? [16, 17] : [16, 18, 19] }, i, odd ? [[0], []] : [[0], [0]]);
        });
        push({ say: `The medians are ${answer.join(', ')}.`, vars: { low: low.length, high: high.length }, pseudoLine: 15, cppLine: 22, result: [...answer] });
        return steps;
      }
    }
  ],
  slips: [
    'Swapping the two kinds of heap. The tops must be at the border.',
    'Dividing by $2$ with whole numbers, which cuts off the half.',
    'Adding two large numbers before halving them. In C++ the sum can be too large for an `int`.'
  ],
  quiz: [
    {
      q: '`low` holds $1, 4, 6$ and `high` holds $7, 9$. Now $5$ arrives. What is the median?',
      choices: [
        { text: '$5.5$', why: 'Sorted: 1, 4, 5, 6, 7, 9. The two in the middle are 5 and 6.', right: true },
        { text: '$6$', why: 'That was the median before 5 came.' },
        { text: '$6.5$', why: '6 moves to high, so the tops are 5 and 6, not 6 and 7.' }
      ]
    },
    {
      q: 'A million numbers have come. How much work is the next one with two heaps?',
      choices: [
        { text: 'A few pushes and pops, each passing about $20$ levels', why: 'Each heap holds half a million numbers in about 19 levels.', right: true },
        { text: 'About half a million moves', why: 'That can happen with the sorted list.' },
        { text: 'All numbers are looked at again', why: 'Only the ways between the top and the bottom of the heaps are.' }
      ]
    },
    {
      q: 'All numbers so far are equal. Do the two heaps still work?',
      choices: [
        { text: 'They do, equal numbers may lie in both halves', why: 'The rule is only that nothing in low is larger than something in high.', right: true },
        { text: 'They fail, equal numbers must be in the same half', why: 'Then the sizes could not be kept even.' },
        { text: 'They fail, a heap drops copies', why: 'A heap keeps equal numbers. A set would drop them.' }
      ]
    }
  ],
  cost: {
    time: '$O(\\log n)$ for each number',
    timeExplain: 'With $n$ numbers so far, a new one causes a few pushes and pops. In the sorted list it can move past all $n$ others. Reading the median takes one or two looks.',
    space: '$O(n)$',
    spaceExplain: 'Every number stays in one of the heaps.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/find-median-from-data-stream',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/heaps-and-priority-queues/find-median-data-stream'
  }
};
