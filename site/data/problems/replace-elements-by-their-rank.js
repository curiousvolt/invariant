// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

const plan = [
  'procedure ranks(nums):',
  '  heap = min-heap with (nums[i], i) for each i',
  '  answer = list of n places, rank = 0',
  '  while heap is not empty:',
  '    (x, i) = take the smallest out of heap',
  '    if x is larger than the value before: rank = rank + 1',
  '    answer[i] = rank',
  '  return answer'
];

export default {
  slug: 'replace-elements-by-their-rank',
  topic: 'heaps',
  title: 'Replace Elements by Their Rank',
  summary: 'Replace each value of a list by its rank. The smallest value gets rank $1$, the next larger one rank $2$, and so on. Equal values get the same rank, and no rank is left out.',
  defaultInput: { nums: [20, 15, 26, 2, 15, 6] },
  extraInputs: [{ nums: [9] }, { nums: [5, 5, 5] }, { nums: [3, 2, 1] }],
  makeInput() {
    const n = 2 + Math.floor(Math.random() * 6);
    return { nums: Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 9)) };
  },
  expected({ nums }) {
    return nums.map((x) => new Set(nums.filter((y) => y <= x)).size);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  for (int t = 0; t < 3000; ++t) {',
    '    vector<int> a(rand() % 30);',
    '    for (int& x : a) x = rand() % 40 - 20;',
    '    set<int> s(a.begin(), a.end());',
    '    vector<int> want;',
    '    for (int x : a) want.push_back((int)distance(s.begin(), s.find(x)) + 1);',
    '    if (ranks(a) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Often it does not matter how large a number is, only which place it takes.',
    uses: [
      { title: 'Lists of winners', detail: 'Times and points become places. Two equal results share a place.' },
      { title: 'Making large numbers small', detail: 'Values up to a billion become numbers from $1$ to $n$. Then they can be used as positions in a list.' }
    ]
  },
  story: {
    title: 'Name tags with places',
    text: 'Each number carries a tag that tells where it stood in the list. Call the numbers up from small to large. The first one gets rank $1$. For each next one, ask: is it larger than the one before? If so, the rank grows by one. If it is equal, it stays. Then use the tag to write the rank at the old place. So the order of the list is kept, though you worked in sorted order.'
  },
  guessFirst: {
    question: 'What are the ranks of $10, 40, 10, 20$?',
    choices: ['$1, 3, 1, 2$', '$1, 4, 1, 3$', '$1, 4, 2, 3$'],
    correctIndex: 0,
    explanation: 'Both $10$ share rank $1$, and no rank is left out after them.'
  },
  onlyOneNote: 'You can also sort a copy, give each different value its rank in a map, and look the ranks up. It takes the same time.',
  approaches: [
    {
      id: 'heap-with-places',
      name: 'Take them out in order',
      wasteful: null,
      idea: 'Put each value with its place into a min-heap. Take them out from small to large and count how many different values have come.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <functional>',
        '#include <queue>',
        '#include <utility>',
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> ranks(vector<int> nums) {',
        '    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> heap;',
        '    for (int i = 0; i < (int)nums.size(); i++) {',
        '        heap.push({nums[i], i});',
        '    }',
        '    vector<int> answer(nums.size());',
        '    int rank = 0;',
        '    int before = 0;',
        '    while (!heap.empty()) {',
        '        int x = heap.top().first;',
        '        int i = heap.top().second;',
        '        heap.pop();',
        '        if (rank == 0 || x > before) {',
        '            rank++;',
        '        }',
        '        before = x;',
        '        answer[i] = rank;',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is the rank of a value?',
          answer: 'How many different values are not larger than it.',
          choices: [
            { text: 'The number of different values up to it', why: 'Equal ones count only once.', right: true },
            { text: 'Its place in the list', why: 'The size decides, not the place.' },
            { text: 'The number of smaller values, plus one', why: 'With equal smaller values that would leave ranks out.' }
          ],
          code: ['go through the values from small to large and count the different ones'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Take the next larger value and write down its rank.',
          choices: [
            { text: 'Smallest one left, write its rank', why: 'So the ranks come in rising order.', right: true },
            { text: 'Compare each value with all others', why: 'That works, but takes $O(n^2)$.' },
            { text: 'Swap values that are in the wrong order', why: 'The list must keep its order.' }
          ],
          code: ['while values are left:', '  take the smallest', '  write its rank at its old place'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you find the old place of a value?',
          answer: 'It travels along with the value.',
          choices: [
            { text: 'Store pairs of value and place', why: 'So nothing has to be searched.', right: true },
            { text: 'Search the value in the list', why: 'That is slow, and equal values are mixed up.' },
            { text: 'Use the rank as the place', why: 'That would give a sorted list.' }
          ],
          code: ['heap = all pairs (value, place)', 'while heap is not empty:', '  (x, i) = take the smallest', '  find its rank', '  answer[i] = rank'],
          added: [0, 2, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store besides the heap?',
          answer: 'The current rank and the value before.',
          choices: [
            { text: '`rank` and the value before', why: 'The comparison tells whether a new rank begins.', right: true },
            { text: 'Only `rank`', why: 'Then equal values would get different ranks.' },
            { text: 'All values seen', why: 'In sorted order the last one is enough.' }
          ],
          code: [...plan.slice(0, 5), '    rank grows if x is a new value', plan[6], plan[7]],
          added: [0, 2, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does the rank grow?',
          answer: 'When the value is larger than the one before.',
          choices: [
            { text: 'Only for a larger value', why: 'Equal ones share the rank.', right: true },
            { text: 'For every value', why: 'Then equal ones would differ.' },
            { text: 'By the difference of the values', why: 'Then ranks would be left out.' }
          ],
          code: plan,
          added: [5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What about the very first value?',
          answer: 'There is none before it. It gets rank $1$.',
          choices: [
            { text: 'It counts as new', why: 'The rank starts at $0$ and grows to $1$.', right: true },
            { text: 'It gets rank $0$', why: 'Ranks begin with $1$.' },
            { text: 'It is skipped', why: 'Each value needs a rank.' }
          ],
          code: plan,
          added: [2, 5]
        }
      ],
      generateSteps({ nums }) {
        const steps = [];
        const n = nums.length;
        const heap = nums.map((x, i) => [x, i]).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
        const answer = Array(n).fill('·');
        let [rank, before, asks] = [0, null, 0];
        const push = (o) => steps.push({ items: nums.map((val, id) => ({ id, val })), trays: [tray('heap: value, place (smallest first)', heap.map(([x, i]) => `${x}, ${i}`), heap.length ? [0] : []), tray('answer', answer)], vars: { rank }, ...o });
        push({ say: 'Put each value into the heap, together with its place.', pseudoLine: [1, 2], cppLine: [7, 8, 9, 11, 12, 13] });
        while (heap.length) {
          const [x, i] = heap.shift();
          const fresh = before === null || x > before;
          const o = { say: `Take ${x}, from place ${i}. ${before === null ? 'It is the first one.' : `The value before was ${before}.`}`, active: [i], pseudoLine: [3, 4], cppLine: [14, 15, 16, 17] };
          if (asks < 3 && (before === null || !fresh || asks < 2)) {
            asks++;
            const r = rank + (fresh ? 1 : 0);
            o.ask = ask(`Which rank does ${x} get?`, [`${r}`, before === null ? 'The smallest value has rank 1.' : fresh ? 'It is larger than the one before.' : 'Equal values share the rank.', true], [`${fresh ? rank : rank + 1}`, before === null ? 'Ranks begin with 1.' : fresh ? 'That is the rank of a smaller value.' : 'It is equal to the one before.'], [`${rank + 2}`, 'A rank would be left out.']);
          }
          push(o);
          if (fresh) rank++;
          before = x;
          answer[i] = rank;
          push({ say: fresh ? `It is new. The rank grows to ${rank}. Write it at place ${i}.` : `It is equal. Write the same rank ${rank} at place ${i}.`, active: [i], pseudoLine: [5, 6], cppLine: fresh ? [18, 19, 21, 22] : [18, 21, 22] });
        }
        push({ say: 'Every value has its rank.', pseudoLine: 7, cppLine: 24, result: [...answer] });
        return steps;
      }
    }
  ],
  slips: [
    'Giving equal values different ranks.',
    'Leaving a rank out after equal values.',
    'Losing the old places while sorting.'
  ],
  quiz: [
    {
      q: 'What is the largest rank in a list?',
      choices: [
        { text: 'The number of different values', why: 'Each different value adds one rank.', right: true },
        { text: 'The length of the list', why: 'Only if all values are different.' },
        { text: 'The largest value', why: 'Ranks do not depend on how large the values are.' }
      ]
    },
    {
      q: 'You add $100$ to every value. What happens to the ranks?',
      choices: [
        { text: 'They stay the same', why: 'The order of the values does not change.', right: true },
        { text: 'They grow by $100$', why: 'Ranks count values, they do not measure them.' },
        { text: 'They are reversed', why: 'Larger ones stay larger.' }
      ]
    },
    {
      q: 'Which way is easiest if a sort function is at hand?',
      choices: [
        { text: 'Sort a copy without repeats and look up each value', why: 'Its place in this copy, plus one, is the rank.', right: true },
        { text: 'Sort the list itself', why: 'Then the old order is lost.' },
        { text: 'Count smaller values for each one', why: 'That takes $O(n^2)$, and equal ones must be left out.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log n)$',
    timeExplain: 'Each value enters and leaves the heap once.',
    space: '$O(n)$',
    spaceExplain: 'The heap and the answer.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/replace-elements-by-their-rank',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sorting/replace-elements-by-their-rank'
  }
};
