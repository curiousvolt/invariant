export default {
  slug: 'k-th-largest-element-in-an-array',
  topic: 'heaps',
  title: 'K-th Largest element in an array',
  summary: 'Find the $k$-th largest number of a list. Equal numbers count separately, so in $[5, 5, 3]$ the second largest is $5$.',
  defaultInput: { nums: [6, 2, 9, 4, 9, 7, 1], k: 3 },
  extraInputs: [{ nums: [4], k: 1 }, { nums: [5, 5, 3], k: 2 }, { nums: [1, 2, 3], k: 3 }],
  makeInput() {
    const nums = Array.from({ length: 6 + Math.floor(Math.random() * 2) }, () => 1 + Math.floor(Math.random() * 30));
    return { nums, k: 2 + Math.floor(Math.random() * 3) };
  },
  expected({ nums, k }) {
    if (k > nums.length) throw new Error('there is no such number');
    // the number with fewer than k larger ones, and at least k that are not smaller
    return nums.find((x) => nums.filter((y) => y > x).length < k && nums.filter((y) => y >= x).length >= k);
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a, int k) {',
    '    for (int x : a) { int more = 0, same = 0; for (int y : a) { more += y > x; same += y >= x; } if (more < k && same >= k) return x; }',
    '    return -1000000;',
    '  };',
    '  if (kthLargest({4}, 1) != 4) return 1;',
    '  if (kthLargest({3, 2, 1, 5, 6, 4}, 2) != 5) return 1;',
    '  if (kthLargest({3, 2, 3, 1, 2, 4, 5, 5, 6}, 4) != 4) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<int> a(1 + rand() % 30);',
    '    for (int& x : a) x = rand() % 40 - 20;',
    '    int k = 1 + rand() % a.size();',
    '    if (kthLargest(a, k) != ref(a, k)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'To remember the three largest numbers of a million, you need room for three and not for a million.',
    uses: [
      { title: 'Leaderboards', detail: 'Results keep coming in, and you show the best ten. Each new one only has to beat the weakest of the ten.' },
      { title: 'Data that does not fit', detail: 'A file is too large to sort in memory. Reading it once with a small heap still gives the answer.' }
    ]
  },
  story: {
    title: 'The weakest one guards the door',
    text: 'A club has only $k$ seats, for the $k$ largest numbers so far. A newcomer needs to beat just one guest: the smallest of those inside. If it does, that guest leaves. So the thing you need at hand is the smallest of the large ones, and that is why this task about the largest uses a min-heap.'
  },
  guessFirst: {
    question: 'You keep the $3$ largest numbers seen so far: $7, 9, 12$. The next number is $8$. Which one do you compare it with?',
    choices: ['With $12$', 'With $7$', 'With all three'],
    correctIndex: 1,
    explanation: '$7$ is the weakest of the three. $8$ is larger, so $7$ goes and $8$ stays. How $8$ compares with the others does not matter.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'sort',
      name: 'Sort the list',
      wasteful: null,
      idea: 'Sort the numbers. The largest is at the end, the second largest just before it, and so on. So the $k$-th largest is at position $n - k$.',
      hasCallStack: false,
      pseudo: [
        'procedure kthLargest(nums, k):',
        '  sort nums',
        '  n = length of nums',
        '  return nums[n - k]'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int kthLargest(vector<int> nums, int k) {',
        '    sort(nums.begin(), nums.end());',
        '    int n = static_cast<int>(nums.size());',
        '    return nums[n - k];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Children stand in a row by height, the smallest first. Where is the third tallest?',
          answer: 'The third from the end.',
          choices: [
            { text: 'Third from the end', why: 'The tallest is last, the second tallest just before.', right: true },
            { text: 'Third from the beginning', why: 'That is the third smallest.' },
            { text: 'In the middle', why: 'That depends on how many children there are.' }
          ],
          code: ['put the numbers in order and count from the end'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Is a loop needed after sorting?',
          answer: 'None. One look at the right position is enough.',
          choices: [
            { text: 'One look is enough', why: 'In a sorted list the position tells you the rank.', right: true },
            { text: 'A loop from the end that counts to $k$', why: 'It gives the right number, but you can go there directly.' },
            { text: 'A loop that removes equal numbers', why: 'Equal numbers count separately here.' }
          ],
          code: ['sort nums', 'look at the k-th place from the end'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The list has $7$ numbers, at positions $0$ to $6$. At which position is the largest one after sorting?',
          answer: 'At position $6$, which is $7 - 1$.',
          choices: [
            { text: 'At position $6$', why: 'Positions start at $0$, so the last one is $n - 1$.', right: true },
            { text: 'At position $7$', why: 'There is no such position.' },
            { text: 'At position $0$', why: 'The smallest is there.' }
          ],
          code: ['sort nums', 'the largest is at n - 1, the second largest at n - 2, ...'],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which numbers do you need for the position?',
          answer: 'The length $n$ of the list and $k$.',
          choices: [
            { text: '$n$ and $k$', why: 'You count $k$ places from the end.', right: true },
            { text: 'Only $k$', why: 'Counting from the end needs to know where the end is.' },
            { text: 'The largest number', why: 'Its value does not say where the others are.' }
          ],
          code: ['sort nums', 'n = length of nums', 'the k-th largest is k places from the end'],
          added: [1, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'Is the $k$-th largest at $n - k$ or at $n - k - 1$?',
          answer: 'At $n - k$. Try it with $k = 1$: it must be the last position, $n - 1$.',
          choices: [
            { text: 'At $n - k$', why: 'For $k = 1$ this gives $n - 1$, the last position.', right: true },
            { text: 'At $n - k - 1$', why: 'For $k = 1$ this gives $n - 2$, the second largest.' },
            { text: 'At $k$', why: 'That counts from the small end.' }
          ],
          code: ['sort nums', 'n = length of nums', 'return nums[n - k]'],
          added: [2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What does it give for $k = n$?',
          answer: 'Position $0$: the smallest number.',
          choices: [
            { text: 'The smallest number', why: '$n - n = 0$.', right: true },
            { text: 'The largest number', why: 'That is $k = 1$.' },
            { text: 'A place outside the list', why: 'Position $0$ exists in every list that is not empty.' }
          ],
          code: ['procedure kthLargest(nums, k):', '  sort nums', '  n = length of nums', '  return nums[n - k]'],
          added: [0, 1, 2, 3]
        }
      ],
      generateSteps({ nums, k }) {
        const arr = nums.map((val, id) => ({ id, val }));
        const n = arr.length;
        const steps = [];
        const push = (o) => steps.push({ items: arr.map((x) => ({ ...x })), vars: { n, k }, ...o });
        push({ say: `Find number ${k} counted from the largest.`, pseudoLine: 0, cppLine: 4 });
        arr.sort((a, b) => a.val - b.val);
        push({ say: 'Sort the list from small to large.', pseudoLine: 1, cppLine: 5 });
        const wrong = [n - k - 1, k, n - k + 1, k - 1].filter((p, i, all) => p >= 0 && p !== n - k && all.indexOf(p) === i);
        push({
          say: `The list has ${n} numbers, at positions 0 to ${n - 1}.`,
          ask: { q: `The largest number is at position ${n - 1}. Where is number ${k} from the largest?`, choices: [
            { text: `At position ${n - k}`, why: `${n} - ${k} = ${n - k}.`, right: true },
            { text: `At position ${wrong[0] ?? n + 1}`, why: 'Test your rule with k = 1: it has to give the last position.' },
            { text: `At position ${wrong[1] ?? n + 2}`, why: `Count ${k} place${k === 1 ? '' : 's'} from the end, with the last one as number 1.` }
          ] },
          pseudoLine: 2, cppLine: 6
        });
        push({ say: `Position ${n - k} holds ${arr[n - k].val}.`, pseudoLine: 3, cppLine: 7, active: [n - k], found: [n - k], result: arr[n - k].val });
        return steps;
      }
    },
    {
      id: 'small-heap',
      name: 'Keep only k numbers in a heap',
      wasteful: 'Sorting puts all numbers in order, but nobody asked for the order of the small ones. It also needs the whole list at once.',
      idea: 'Keep a min-heap with the $k$ largest numbers seen so far. Add each number, and if there are more than $k$, remove the smallest. In the end the smallest one in the heap is the answer.',
      hasCallStack: false,
      pseudo: [
        'procedure kthLargest(nums, k):',
        '  heap = empty min-heap',
        '  for each x in nums:',
        '    push x onto heap',
        '    if size of heap > k:',
        '      pop the smallest from heap',
        '  return smallest of heap'
      ],
      cpp: [
        '#include <vector>',
        '#include <queue>',
        'using namespace std;',
        '',
        'int kthLargest(vector<int> nums, int k) {',
        '    priority_queue<int, vector<int>, greater<int>> heap;',
        '    for (int x : nums) {',
        '        heap.push(x);',
        '        if (static_cast<int>(heap.size()) > k) {',
        '            heap.pop();',
        '        }',
        '    }',
        '    return heap.top();',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You read numbers from a very long roll of paper and can note only $3$. At the end you must name the third largest. What do you keep?',
          answer: 'The three largest so far. At the end the smallest of them is the answer.',
          choices: [
            { text: 'The three largest so far', why: 'A number that is not among them can never be the third largest.', right: true },
            { text: 'The last three', why: 'Large numbers may come early.' },
            { text: 'Only the largest', why: 'You could not tell the second or third.' }
          ],
          code: ['keep the k largest numbers seen so far'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What do you do with every new number?',
          answer: 'Let it in, and if there are too many, throw the smallest one out.',
          choices: [
            { text: 'Let it in, then remove the smallest if there are too many', why: 'It may be the newcomer itself that goes, and that is fine.', right: true },
            { text: 'Let it in, then remove the largest if there are too many', why: 'You would lose the very numbers you want.' },
            { text: 'Let it in only if it is a new largest number', why: 'A number between the others can be the third largest.' }
          ],
          code: ['for each x in nums:', '  let x in', '  if there are more than k: remove the smallest'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Which operation has to be quick?',
          answer: 'Finding and removing the smallest of the kept numbers.',
          choices: [
            { text: 'Finding and removing the smallest', why: 'It is needed for nearly every number.', right: true },
            { text: 'Finding the largest', why: 'The largest one is never asked for.' },
            { text: 'Finding a given number', why: 'You never search for a certain value.' }
          ],
          code: ['heap = something that quickly gives its smallest', 'for each x in nums:', '  put x into heap', '  if heap holds more than k: remove its smallest'],
          added: [0, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'For the $k$ largest you need a heap. With which number on top?',
          answer: 'The smallest. A min-heap has it on top, ready to be removed.',
          choices: [
            { text: 'With the smallest on top', why: 'The weakest of the kept ones is the one that has to go.', right: true },
            { text: 'With the largest on top', why: 'Then the smallest could be anywhere in the heap.' },
            { text: 'It makes no difference', why: 'A heap gives only its top quickly.' }
          ],
          code: ['heap = empty min-heap', 'for each x in nums:', '  push x onto heap', '  if heap holds more than k: remove its smallest', 'return smallest of heap'],
          added: [0, 2, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'The heap has just reached exactly $k$ numbers. Do you remove one?',
          answer: 'Not yet. Remove one only when there are more than $k$.',
          choices: [
            { text: 'Not yet, $k$ are allowed', why: 'The test is `>`, not `>=`.', right: true },
            { text: 'Remove the smallest', why: 'You would end with $k - 1$ numbers, and the answer would be too large.' },
            { text: 'Remove the newest', why: 'How new a number is does not matter.' }
          ],
          code: ['heap = empty min-heap', 'for each x in nums:', '  push x onto heap', '  if size of heap > k:', '    pop the smallest from heap', 'return smallest of heap'],
          added: [3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list is $[5, 5, 3]$ and $k = 2$. What remains in the heap?',
          answer: '$5$ and $5$. So the answer is $5$: equal numbers count separately.',
          choices: [
            { text: '$5$ and $5$', why: 'The $3$ is removed as soon as it comes in.', right: true },
            { text: '$5$ and $3$', why: 'A heap keeps equal numbers. It does not drop copies like a set.' },
            { text: 'Only one $5$', why: 'Two numbers may stay, and nothing removes a copy.' }
          ],
          code: ['procedure kthLargest(nums, k):', '  heap = empty min-heap', '  for each x in nums:', '    push x onto heap', '    if size of heap > k:', '      pop the smallest from heap', '  return smallest of heap'],
          added: [0]
        }
      ],
      generateSteps({ nums, k }) {
        const arr = nums.map((val, id) => ({ id, val }));
        const heap = [];
        const steps = [];
        let asks = 0;
        const push = (o, hot = []) => steps.push({
          items: arr.map((x) => ({ ...x })),
          trays: [{ label: `heap, smallest first (at most ${k})`, items: heap.map((h) => ({ id: `h${h.id}`, val: h.val })), active: hot }],
          ...o
        });
        push({ say: `Keep the ${k} largest number${k === 1 ? '' : 's'} seen so far.`, vars: { k, size: 0 }, pseudoLine: 1, cppLine: 5 });
        arr.forEach((x, i) => {
          const full = heap.length === k;
          if (full && asks < 3) {
            asks++;
            const low = heap[0].val;
            const stays = x.val > low;
            push({
              say: `The heap is full, and its smallest number is ${low}. The next number is ${x.val}.`,
              ask: { q: `The heap holds ${heap.map((h) => h.val).join(', ')}, and ${k === 1 ? 'only 1 is' : `at most ${k} are`} allowed. Now comes ${x.val}. What is left afterwards?`, choices: [
                { text: stays ? `${low} goes and ${x.val} stays` : `The same numbers as before`, why: stays ? `${x.val} is larger than ${low}, the smallest one.` : `${x.val} is not larger than ${low}, so nothing gets better.`, right: true },
                { text: stays ? `${x.val} is not let in` : `${low} goes, although ${x.val} is not larger`, why: stays ? `It is larger than ${low}, so it is one of the ${k} largest so far.` : 'The smallest number has to go.' },
                { text: `${heap[heap.length - 1].val} has to go${k === 1 ? ' in any case' : ''}`, why: k === 1 ? 'The larger one of the two stays.' : 'That is the largest, and you want to keep the large ones.' }
              ] },
              vars: { k, size: heap.length }, pseudoLine: 3, cppLine: 7, active: [i]
            }, [0]);
          }
          heap.push(x);
          heap.sort((a, b) => a.val - b.val || b.id - a.id);
          if (heap.length > k) {
            const out = heap.shift();
            push({ say: `Add ${x.val}. That is one too many, so remove the smallest, ${out.val}.`, vars: { k, size: heap.length }, pseudoLine: [3, 4, 5], cppLine: [7, 8, 9], active: [i] });
          } else push({ say: `Add ${x.val}. There is still room.`, vars: { k, size: heap.length }, pseudoLine: [2, 3, 4], cppLine: [6, 7, 8], active: [i] }, [heap.indexOf(x)]);
        });
        push({ say: `The smallest number in the heap is ${heap[0].val}. It is number ${k} from the largest.`, vars: { k, size: heap.length }, pseudoLine: 6, cppLine: 12, result: heap[0].val }, [0]);
        return steps;
      }
    }
  ],
  slips: [
    'Using a max-heap for the small version. The number that has to go is the smallest.',
    'Removing one as soon as there are $k$ numbers.',
    'Treating equal numbers as one.'
  ],
  quiz: [
    {
      q: 'You want the $k$-th smallest number with a heap of size $k$. Which heap do you use?',
      choices: [
        { text: 'A max-heap', why: 'You keep the k smallest, and the largest of them has to go first.', right: true },
        { text: 'A min-heap', why: 'It would hide the largest of the kept numbers.' },
        { text: 'Two heaps', why: 'One is enough.' }
      ]
    },
    {
      q: 'The list has a million numbers and $k = 5$. How many numbers does the heap hold at most?',
      choices: [
        { text: '$6$', why: 'Five, and for a moment the newcomer.', right: true },
        { text: 'A million', why: 'One is removed whenever there are more than five.' },
        { text: '$20$', why: 'That is about the number of levels of a heap with a million numbers.' }
      ]
    },
    {
      q: 'In C++, what is on top of a plain `priority_queue<int>`?',
      choices: [
        { text: 'The largest number', why: 'For the smallest on top you have to add `greater<int>`.', right: true },
        { text: 'The smallest number', why: 'That needs `priority_queue<int, vector<int>, greater<int>>`.' },
        { text: 'The number added last', why: 'That would be a stack.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log k)$',
    timeExplain: 'Each of the $n$ numbers goes into a heap of at most $k + 1$ numbers. Sorting takes $O(n \\log n)$.',
    space: '$O(k)$',
    spaceExplain: 'The heap holds at most $k + 1$ numbers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/k-th-largest-element-in-an-array',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/k-th-largest-element-in-an-array'
  }
};
