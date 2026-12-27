const tiles = (list) => list.map((val, id) => ({ id, val }));

// One labelled row under the stage.
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

// The children of position i are at 2i + 1 and 2i + 2.
const drawHeap = (heap, extra) => ({
  layout: 'tree',
  directed: false,
  nodes: heap.map((h) => ({ id: `t${h.id}`, val: h.val })),
  edges: heap.slice(1).map((h, k) => ({ from: `t${heap[k >> 1].id}`, to: `t${h.id}`, side: k % 2 ? 'R' : 'L' })),
  ...extra
});

export default {
  slug: 'kth-largest-element-in-a-stream-of-running-integers',
  topic: 'heaps',
  title: 'Kth largest element in a stream of running integers',
  summary: 'Numbers arrive one after the other. After each new one, tell the $k$-th largest of all numbers so far. A few numbers are there from the start.',
  defaultInput: { k: 3, nums: [4, 5, 8, 2], add: [3, 5, 10, 9, 4] },
  extraInputs: [{ k: 1, nums: [], add: [3, 1, 7] }, { k: 2, nums: [6], add: [6, 6] }],
  makeInput() {
    const list = (n) => Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 20));
    const k = 1 + Math.floor(Math.random() * 3);
    return { k, nums: list(k + Math.floor(Math.random() * 2)), add: list(4 + Math.floor(Math.random() * 2)) };
  },
  expected({ k, nums, add }) {
    return add.map((_, i) => [...nums, ...add.slice(0, i + 1)].sort((a, b) => b - a)[k - 1]);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <algorithm>',
    'int main() {',
    '  auto ref = [](int k, vector<int> a, const vector<int>& add) { vector<int> r; for (int x : add) { a.push_back(x); sort(a.rbegin(), a.rend()); r.push_back(a[k - 1]); } return r; };',
    '  if (kthLargestAfterEach(3, {4, 5, 8, 2}, {3, 5, 10, 9, 4}) != vector<int>{4, 5, 5, 8, 8}) return 1;',
    '  if (kthLargestAfterEach(1, {}, {-3, -2, -4, 0, 4}) != vector<int>{-3, -2, -2, 0, 4}) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    int k = 1 + rand() % 6;',
    '    vector<int> a(k - 1 + rand() % 6), add(1 + rand() % 15);',
    '    for (int& x : a) x = rand() % 40 - 20;',
    '    for (int& x : add) x = rand() % 40 - 20;',
    '    if (kthLargestAfterEach(k, a, add) != ref(k, a, add)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'To know the third largest number of all time, you need to remember exactly three numbers.',
    uses: [
      { title: 'A place on the podium', detail: 'What does it take to get into the top ten? Only the score of place ten matters.' },
      { title: 'Bids that keep coming', detail: 'Five items are sold to the five highest bidders. The fifth highest bid is the price to beat.' }
    ]
  },
  story: {
    title: 'The weakest of the best guards the door',
    text: 'Keep only the $k$ largest numbers. The smallest of them is the answer, and at the same time the guard: a new number gets in only if it is larger than the guard. Then the guard leaves. That is why you use a heap with the smallest on top, although you are looking for large numbers. It sounds the wrong way round and is exactly right.'
  },
  guessFirst: {
    question: 'You keep the $k$ largest numbers in a heap. Which value must be quickly at hand?',
    choices: ['The largest of them', 'The smallest of them', 'The one in the middle'],
    correctIndex: 1,
    explanation: 'The smallest of the $k$ largest is the $k$-th largest. It is also the one that has to leave when a better one comes.'
  },
  onlyOneNote: 'You could sort everything after each number. That looks at old numbers again and again that can never matter any more.',
  approaches: [
    {
      id: 'guard',
      name: 'A min-heap of k numbers',
      wasteful: null,
      idea: 'Put each number into a min-heap. When it holds more than $k$ numbers, take the smallest out. Then the top is the $k$-th largest.',
      hasCallStack: false,
      pseudo: [
        'procedure keep(heap, k, x):',
        '  push x onto heap',
        '  if size of heap > k:',
        '    pop the smallest from heap',
        'procedure kthLargestAfterEach(k, nums, add):',
        '  heap = empty min-heap',
        '  for each x in nums:',
        '    keep(heap, k, x)',
        '  answer = empty list',
        '  for each x in add:',
        '    keep(heap, k, x)',
        '    append the smallest of heap to answer',
        '  return answer'
      ],
      cpp: [
        '#include <vector>',
        '#include <queue>',
        '#include <functional>',
        'using namespace std;',
        '',
        'void keep(priority_queue<int, vector<int>, greater<int>>& heap, int k, int x) {',
        '    heap.push(x);',
        '    if ((int)heap.size() > k) {',
        '        heap.pop();',
        '    }',
        '}',
        '',
        'vector<int> kthLargestAfterEach(int k, const vector<int>& nums, const vector<int>& add) {',
        '    priority_queue<int, vector<int>, greater<int>> heap;',
        '    for (int x : nums) {',
        '        keep(heap, k, x);',
        '    }',
        '    vector<int> answer;',
        '    for (int x : add) {',
        '        keep(heap, k, x);',
        '        answer.push_back(heap.top());',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: '$k$ is $3$, and you have seen $9, 8, 7$ and $2$. Can the $2$ ever become the third largest?',
          answer: 'Never. Three larger numbers are there, and numbers do not disappear.',
          choices: [
            { text: 'It can be forgotten', why: 'The number of larger ones can only grow.', right: true },
            { text: 'Yes, if smaller numbers come', why: 'Those do not change that three are larger.' },
            { text: 'Yes, if the $9$ leaves', why: 'Numbers stay once they have arrived.' }
          ],
          code: ['remember only the k largest numbers'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What happens with each new number?',
          answer: 'It joins the group. If the group is too large, the smallest one leaves.',
          choices: [
            { text: 'In with it, then out with the smallest if there are more than $k$', why: 'The group is right again after each number.', right: true },
            { text: 'It is compared with all $k$ numbers', why: 'The smallest one is enough to decide.' },
            { text: 'The group is sorted again', why: 'Only the smallest has to be known.' }
          ],
          code: ['for each number:', '  put it into the group', '  if there are more than k, remove the smallest'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Which tool gives you the smallest of a changing group quickly?',
          answer: 'A min-heap.',
          choices: [
            { text: 'A heap with the smallest on top', why: 'Both putting in and taking out the smallest are quick.', right: true },
            { text: 'A heap with the largest on top', why: 'You need the other end of the group.' },
            { text: 'An ordinary list', why: 'You would have to look through it each time.' }
          ],
          code: ['for each number:', '  push it onto the min-heap', '  if the heap has more than k numbers, pop the smallest'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'The heap holds the $k$ largest numbers. Where is the answer?',
          answer: 'On top: the smallest of the $k$ largest is the $k$-th largest.',
          choices: [
            { text: 'On top of the heap', why: 'Exactly $k - 1$ numbers in the heap stand before it in the order.', right: true },
            { text: 'At the bottom of the heap', why: 'There lie larger ones.' },
            { text: 'It is the number just added', why: 'That one may have been thrown out at once.' }
          ],
          code: ['procedure keep(heap, k, x):', '  push x onto heap', '  if size of heap > k:', '    pop the smallest from heap', 'for each new number: keep it, then read the top'],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'The heap has $3$ numbers with $5$ on top, and a $3$ arrives. What happens?',
          answer: 'It goes in, there are four, and the $3$ is the smallest, so it leaves again.',
          choices: [
            { text: 'The $3$ goes in and straight out again', why: 'The top is $5$ as before.', right: true },
            { text: 'The $5$ leaves', why: 'The $3$ is smaller, so it is the one on top.' },
            { text: 'The $3$ becomes the answer', why: 'Three numbers are at least $5$.' }
          ],
          code: ['procedure keep(heap, k, x):', '  push x onto heap', '  if size of heap > k:', '    pop the smallest from heap', 'procedure kthLargestAfterEach(k, nums, add):', '  heap = empty min-heap', '  for each x in nums:', '    keep(heap, k, x)', '  answer = empty list', '  for each x in add:', '    keep(heap, k, x)', '    append the smallest of heap to answer', '  return answer'],
          added: [4, 5, 6, 7, 8, 9, 10, 11, 12]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What if there are fewer than $k$ numbers at the start?',
          answer: 'Then nobody is thrown out yet. The task promises that there are at least $k$ after the first new number.',
          choices: [
            { text: 'The heap simply grows until it has $k$', why: 'Only from then on is its top the right answer.', right: true },
            { text: 'The loop fails', why: 'It works with any number of values.' },
            { text: 'Fill it up with zeros', why: 'Zeros could be mistaken for real numbers.' }
          ],
          code: ['procedure keep(heap, k, x):', '  push x onto heap', '  if size of heap > k:', '    pop the smallest from heap', 'procedure kthLargestAfterEach(k, nums, add):', '  heap = empty min-heap', '  for each x in nums:', '    keep(heap, k, x)', '  answer = empty list', '  for each x in add:', '    keep(heap, k, x)', '    append the smallest of heap to answer', '  return answer'],
          added: [2, 3]
        }
      ],
      generateSteps({ k, nums, add }) {
        const heap = [];
        const steps = [];
        const answer = [];
        let ids = 0;
        let asks = 0;
        const swap = (a, b) => ([heap[a], heap[b]] = [heap[b], heap[a]]);
        const insert = (x) => {
          heap.push({ id: ids++, val: x });
          let i = heap.length - 1;
          while (i > 0 && heap[(i - 1) >> 1].val > heap[i].val) {
            swap(i, (i - 1) >> 1);
            i = (i - 1) >> 1;
          }
        };
        const drop = () => {
          const top = heap[0].val;
          heap[0] = heap[heap.length - 1];
          heap.pop();
          for (let i = 0; 2 * i + 1 < heap.length; ) {
            let c = 2 * i + 1;
            if (c + 1 < heap.length && heap[c + 1].val < heap[c].val) c++;
            if (heap[i].val <= heap[c].val) break;
            swap(i, c);
            i = c;
          }
          return top;
        };
        const push = (j, o) => steps.push({ items: tiles(add), sorted: add.map((_, i) => i).filter((i) => i < j), ...(heap.length ? { graph: drawHeap(heap, { active: [`t${heap[0].id}`] }) } : {}), trays: [tray('answers', answer)], vars: { k, size: heap.length }, ...o });
        push(0, { say: `Keep only the ${k} largest ${k === 1 ? 'number' : 'numbers'}. The tiles are the numbers still to come.`, pseudoLine: 5, cppLine: 13 });
        nums.forEach((x) => {
          insert(x);
          if (heap.length > k) drop();
        });
        if (nums.length) push(0, { say: `From the start there are ${nums.join(', ')}. The heap keeps ${heap.map((h) => h.val).sort((a, b) => a - b).join(', ')}.`, pseudoLine: [6, 7], cppLine: [14, 15] });
        add.forEach((x, j) => {
          const full = heap.length === k;
          if (asks < 3 && full && heap.length) {
            asks++;
            const top = heap[0].val;
            const next = [...heap.map((h) => h.val), x].sort((a, b) => a - b).slice(-k)[0];
            push(j, {
              say: `${x} arrives. The top of the heap is ${top}.`, active: [j], pseudoLine: 1, cppLine: 6,
              ask: ask(`The heap holds ${heap.map((h) => h.val).sort((a, b) => a - b).join(', ')}, and ${x} arrives. What is on top afterwards?`,
                [`${next}`, x <= top ? `${x} goes in and out again.` : `${top} leaves, and the smallest of the rest is on top.`, true], [`${x}`, x <= top ? `${k} ${k === 1 ? 'number is' : 'numbers are'} at least as large.` : 'A smaller one of the kept numbers is on top.'], [`${top}`, `${x} is larger, so ${top} has to leave.`], [`${Math.max(x, ...heap.map((h) => h.val))}`, 'That is the largest. The top is the smallest one kept.'], [`${next + 1}`, 'This number is not on top.'], [`${next + 2}`, 'This number is not on top.'])
            });
          }
          insert(x);
          push(j, { say: `Put ${x} into the heap. It now holds ${heap.length}.`, active: [j], pseudoLine: 1, cppLine: 6 });
          if (heap.length > k) {
            const out = drop();
            push(j, { say: `That is more than ${k}. The smallest, ${out}, leaves.`, active: [j], pseudoLine: [2, 3], cppLine: [7, 8] });
          }
          answer.push(heap[0].val);
          push(j + 1, { say: `The top is ${heap[0].val}. That is ${k === 1 ? 'the largest number' : `number ${k} from the top`} so far.`, pseudoLine: 11, cppLine: 20 });
        });
        if (!asks) push(add.length, { say: 'All numbers have arrived.', pseudoLine: 11, cppLine: 20, ask: ask('How many numbers does the heap hold now?', [`${heap.length}`, 'Never more than k.', true], [`${nums.length + add.length + 1}`, 'Small numbers are thrown out.'], ['0', 'The largest ones are kept.']) });
        push(add.length, { say: `The answers are ${answer.join(', ')}.`, pseudoLine: 12, cppLine: 22, result: answer });
        return steps;
      }
    }
  ],
  slips: [
    'Using a heap with the largest on top. Then the $k$-th largest is buried.',
    'Throwing out a number before the new one is in. The new one may be the smallest itself.',
    'Leaving out equal numbers. In $5, 5, 4$ the second largest is $5$.'
  ],
  quiz: [
    {
      q: '$k = 2$ and the numbers so far are $7, 7, 3$. What is the second largest?',
      choices: [
        { text: '$7$', why: 'Equal numbers count separately.', right: true },
        { text: '$3$', why: 'Two numbers are larger than it.' },
        { text: 'There is none', why: 'The second 7 is the second largest.' }
      ]
    },
    {
      q: 'A new number is smaller than the top of the full heap. What changes?',
      choices: [
        { text: 'Nothing', why: 'It would be the smallest of k + 1 numbers and leaves at once.', right: true },
        { text: 'The answer becomes smaller', why: 'The k largest numbers are the same as before.' },
        { text: 'The top leaves', why: 'The new number is smaller, so it leaves instead.' }
      ]
    },
    {
      q: 'A million numbers arrive and $k$ is $10$. How many numbers have to be remembered?',
      choices: [
        { text: '$10$', why: 'Every number with 10 larger ones above it is out for good.', right: true },
        { text: 'A million', why: 'Most of them can never matter again.' },
        { text: '$20$', why: 'The heap has at most one more than k for a moment.' }
      ]
    }
  ],
  cost: {
    time: '$O(\\log k)$',
    timeExplain: 'For each new number, because the heap never holds more than $k + 1$ numbers.',
    space: '$O(k)$',
    spaceExplain: 'Only the $k$ largest numbers are kept.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/kth-largest-element-in-a-stream-of-running-integers',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/heaps-and-priority-queues/kth-largest-element-stream'
  }
};
