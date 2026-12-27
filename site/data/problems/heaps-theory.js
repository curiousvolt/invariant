// The children of position i are at 2i + 1 and 2i + 2.
const drawHeap = (heap, extra) => ({
  layout: 'tree',
  directed: false,
  nodes: heap.map((h) => ({ id: `t${h.id}`, val: h.val })),
  edges: heap.slice(1).map((h, k) => ({ from: `t${heap[k >> 1].id}`, to: `t${h.id}`, side: k % 2 ? 'R' : 'L' })),
  ...extra
});
export default {
  slug: 'heaps-theory',
  topic: 'heaps',
  title: 'Heaps (Theory Video)',
  summary: 'A min-heap always gives you the smallest of its numbers at once, and lets you add and remove quickly. Learn how it works: put all numbers of a list into a heap one by one, then take the smallest out again and again. They come out sorted.',
  defaultInput: { nums: [7, 3, 9, 1, 5] },
  extraInputs: [{ nums: [] }, { nums: [4] }, { nums: [2, 2, 1] }],
  makeInput() {
    return { nums: Array.from({ length: 5 + Math.floor(Math.random() * 2) }, () => 1 + Math.floor(Math.random() * 30)) };
  },
  expected({ nums }) {
    return [...nums].sort((a, b) => a - b);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <algorithm>',
    'int main() {',
    '  vector<vector<int>> fixed = {{}, {4}, {2, 1}, {5, 5, 5}, {1, 2, 3, 4, 5, 6, 7}, {7, 6, 5, 4, 3, 2, 1}, {0, -3, 2, -3}};',
    '  for (auto a : fixed) { vector<int> want = a; sort(want.begin(), want.end()); if (throughHeap(a) != want) return 1; }',
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<int> a(rand() % 40);',
    '    for (int& x : a) x = rand() % 60 - 30;',
    '    vector<int> want = a;',
    '    sort(want.begin(), want.end());',
    '    if (throughHeap(a) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A sorted list knows the order of everything. A heap knows only who is first, and that is why it is so quick to change.',
    uses: [
      { title: 'What is most urgent?', detail: 'A hospital desk or an operating system takes the most urgent case next, while new ones keep arriving.' },
      { title: 'Shortest ways', detail: 'Route planners always go on from the nearest place found so far. A heap hands it over.' }
    ]
  },
  story: {
    title: 'A tree without pointers',
    text: 'A heap is a tree with one rule: no child is smaller than its parent. So the smallest number is at the top. The tree is filled level by level, from left to right, and that allows a trick: write it down as a plain list. The children of position $i$ are at $2i + 1$ and $2i + 2$, and its parent is at $(i - 1) / 2$. Nothing else has to be stored.'
  },
  guessFirst: {
    question: 'A heap holds a million numbers. You add a new one. How many numbers does it have to be compared with, at most?',
    choices: ['About $20$', 'All million', 'Half a million'],
    correctIndex: 0,
    explanation: 'It climbs from the bottom towards the top, one level at a time. A tree with a million places has only about $20$ levels.'
  },
  onlyOneNote: 'In real C++ code you use the ready-made `priority_queue`. It has the largest number on top. For the smallest on top write `priority_queue<int, vector<int>, greater<int>>`. Building one by hand once shows why it is fast.',
  approaches: [
    {
      id: 'sift',
      name: 'Climb up, sink down',
      wasteful: null,
      idea: 'To add a number, put it at the end and swap it with its parent while it is smaller. To remove the smallest, move the last number to the top and swap it with its smaller child while it is larger.',
      hasCallStack: false,
      pseudo: [
        'procedure climb(heap, i):',
        '  while i > 0:',
        '    p = (i - 1) / 2',
        '    if heap[p] <= heap[i]:',
        '      break',
        '    swap heap[p] and heap[i]',
        '    i = p',
        'procedure sink(heap, size):',
        '  i = 0',
        '  while 2 * i + 1 < size:',
        '    c = 2 * i + 1',
        '    if c + 1 < size and heap[c + 1] < heap[c]:',
        '      c = c + 1',
        '    if heap[i] <= heap[c]:',
        '      break',
        '    swap heap[i] and heap[c]',
        '    i = c',
        'procedure throughHeap(nums):',
        '  heap = empty list',
        '  for each x in nums:',
        '    append x to heap',
        '    climb(heap, length of heap - 1)',
        '  answer = empty list',
        '  for size from length of heap down to 1:',
        '    append heap[0] to answer',
        '    heap[0] = heap[size - 1]',
        '    sink(heap, size - 1)',
        '  return answer'
      ],
      cpp: [
        '#include <vector>',
        '#include <utility>',
        'using namespace std;',
        '',
        'void climb(vector<int>& heap, int i) {',
        '    while (i > 0) {',
        '        int p = (i - 1) / 2;',
        '        if (heap[p] <= heap[i]) {',
        '            break;',
        '        }',
        '        swap(heap[p], heap[i]);',
        '        i = p;',
        '    }',
        '}',
        '',
        'void sink(vector<int>& heap, int size) {',
        '    int i = 0;',
        '    while (2 * i + 1 < size) {',
        '        int c = 2 * i + 1;',
        '        if (c + 1 < size && heap[c + 1] < heap[c]) {',
        '            c++;',
        '        }',
        '        if (heap[i] <= heap[c]) {',
        '            break;',
        '        }',
        '        swap(heap[i], heap[c]);',
        '        i = c;',
        '    }',
        '}',
        '',
        'vector<int> throughHeap(vector<int> nums) {',
        '    vector<int> heap;',
        '    for (int x : nums) {',
        '        heap.push_back(x);',
        '        climb(heap, static_cast<int>(heap.size()) - 1);',
        '    }',
        '    vector<int> answer;',
        '    for (int size = static_cast<int>(heap.size()); size >= 1; --size) {',
        '        answer.push_back(heap[0]);',
        '        heap[0] = heap[size - 1];',
        '        sink(heap, size - 1);',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'In a company nobody may be better paid than their boss. A new person joins at the bottom with a very high salary. How do you repair the rule with little trouble?',
          answer: 'Let them change places with their boss, then with the next boss, until the rule holds.',
          choices: [
            { text: 'Swap them with their boss, step by step upwards', why: 'Only the people on this one way are touched.', right: true },
            { text: 'Sort the whole company', why: 'That is far more work than needed.' },
            { text: 'Put them at the very top', why: 'They may be better paid than their boss and still not the best paid of all.' }
          ],
          code: ['add at the bottom and climb; remove at the top and sink'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'A new number stands at the end of the heap. What repeats until it is in the right place?',
          answer: 'Compare it with its parent, and swap if it is smaller.',
          choices: [
            { text: 'Compare with the parent, swap if smaller', why: 'Once the parent is not larger, everything above is fine as well.', right: true },
            { text: 'Compare with the brother, swap if smaller', why: 'Brothers have no order between them.' },
            { text: 'Compare with the top, swap if smaller', why: 'That would jump over the levels in between.' }
          ],
          code: ['climb: while the number is smaller than its parent, swap the two', 'sink: while the number is larger than a child, swap it with a child'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A number sinks. It is larger than both of its children, $4$ and $6$. With which one do you swap?',
          answer: 'With $4$, the smaller one. It becomes the parent of $6$, and that is allowed.',
          choices: [
            { text: 'With the smaller one, $4$', why: 'The new parent must not be larger than the other child.', right: true },
            { text: 'With the larger one, $6$', why: 'Then $6$ would stand above $4$, which breaks the rule.' },
            { text: 'With either one', why: 'One of the two choices breaks the rule.' }
          ],
          code: ['climb: while the number is smaller than its parent:', '  swap it with its parent', 'sink: while the number is larger than its smaller child:', '  swap it with its smaller child'],
          added: [0, 1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'The heap is a plain list. A number stands at position $5$. Where is its parent?',
          answer: 'At $(5 - 1) / 2 = 2$, with whole-number division.',
          choices: [
            { text: 'At position $2$', why: 'The children of $2$ are $2 \\cdot 2 + 1 = 5$ and $6$.', right: true },
            { text: 'At position $4$', why: 'That is only its neighbour in the list.' },
            { text: 'At position $3$', why: 'The children of $3$ are at $7$ and $8$.' }
          ],
          code: ['climb(heap, i): while i > 0:', '  p = (i - 1) / 2', '  stop if heap[p] <= heap[i], else swap them and go on at p', 'sink(heap, size): i = 0, while there is a child:', '  c = position of the smaller child', '  stop if heap[i] <= heap[c], else swap them and go on at c'],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'The heap has $6$ numbers, at positions $0$ to $5$. Which children does position $2$ have?',
          answer: 'Only one, at $5$. Position $6$ is outside, so check before you compare.',
          choices: [
            { text: 'One, at position $5$', why: 'Position $6$ would be past the end.', right: true },
            { text: 'Two, at positions $5$ and $6$', why: 'There is no position $6$ among $6$ numbers.' },
            { text: 'None', why: '$2 \\cdot 2 + 1 = 5$ is still inside.' }
          ],
          code: ['procedure climb(heap, i): as before', 'procedure sink(heap, size):', '  i = 0', '  while 2 * i + 1 < size:', '    c = 2 * i + 1', '    if c + 1 < size and heap[c + 1] < heap[c]:', '      c = c + 1', '    if heap[i] <= heap[c]:', '      break', '    swap heap[i] and heap[c]', '    i = c'],
          added: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'You take the smallest number from the top. Why is the last number moved there, and not one of the children?',
          answer: 'The tree must stay full from left to right. Only the last place can become empty without leaving a hole.',
          choices: [
            { text: 'Only the last place can go without leaving a hole', why: 'With a hole, the sums $2i + 1$ and $2i + 2$ would point to nothing.', right: true },
            { text: 'The last number is always the largest', why: 'It need not be. The largest can be at any place without children.' },
            { text: 'It saves the sinking', why: 'The last number nearly always has to sink.' }
          ],
          code: ['procedure climb(heap, i):', '  while i > 0:', '    p = (i - 1) / 2', '    if heap[p] <= heap[i]:', '      break', '    swap heap[p] and heap[i]', '    i = p', 'procedure sink(heap, size):', '  i = 0', '  while 2 * i + 1 < size:', '    c = 2 * i + 1', '    if c + 1 < size and heap[c + 1] < heap[c]:', '      c = c + 1', '    if heap[i] <= heap[c]:', '      break', '    swap heap[i] and heap[c]', '    i = c', 'procedure throughHeap(nums):', '  heap = empty list', '  for each x in nums:', '    append x to heap', '    climb(heap, length of heap - 1)', '  answer = empty list', '  for size from length of heap down to 1:', '    append heap[0] to answer', '    heap[0] = heap[size - 1]', '    sink(heap, size - 1)', '  return answer'],
          added: [17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27]
        }
      ],
      generateSteps({ nums }) {
        const heap = [];
        const answer = [];
        const steps = [];
        let asks = 0;
        let size = 0;
        const push = (o, active = []) => steps.push({
          items: heap.slice(0, size).map((h) => ({ ...h })),
          graph: drawHeap(heap.slice(0, size), { active: active.map((i) => `t${heap[i].id}`) }),
          trays: [{ label: 'taken out', items: answer.map((h) => ({ id: `a${h.id}`, val: h.val })), active: [] }],
          active,
          ...o
        });
        const swap = (a, b) => { [heap[a], heap[b]] = [heap[b], heap[a]]; };
        push({ say: 'Start with an empty heap. The tiles show the list, and the tree shows the same numbers as a heap.', vars: { size }, pseudoLine: 18, cppLine: 31 });
        nums.forEach((x, id) => {
          heap.push({ id, val: x });
          size++;
          let i = size - 1;
          push({ say: `Put ${x} at the end, at position ${i}.`, vars: { size, i }, pseudoLine: [19, 20, 21], cppLine: [32, 33, 34] }, [i]);
          while (i > 0) {
            const p = (i - 1) >> 1;
            const up = heap[p].val > heap[i].val;
            if (asks < 2) {
              asks++;
              push({
                say: `${x} is at position ${i}. Its parent is ${heap[p].val}, at position ${p}.`,
                ask: { q: `${x} stands below ${heap[p].val}. The smallest number must be on top. What happens?`, choices: [
                  { text: 'They change places', why: up ? `${x} is smaller, so it must not stand below ${heap[p].val}.` : `${x} is not smaller than its parent.`, right: up },
                  { text: `${x} stays where it is`, why: up ? 'A child must not be smaller than its parent.' : 'The rule holds here, and so it holds further up.', right: !up },
                  { text: `${x} goes straight to the top`, why: 'It climbs one level at a time and stops as soon as the rule holds.' }
                ] },
                vars: { size, i, p }, pseudoLine: [2, 3], cppLine: [6, 7]
              }, [i, p]);
            }
            if (!up) {
              push({ say: `${heap[p].val} is not larger than ${x}. Stop.`, vars: { size, i, p }, pseudoLine: [3, 4], cppLine: [7, 8] }, [i]);
              break;
            }
            swap(p, i);
            push({ say: `${x} is smaller than ${heap[i].val}. Swap them.`, vars: { size, i: p }, pseudoLine: [5, 6], cppLine: [10, 11] }, [p]);
            i = p;
          }
        });
        while (size > 0) {
          const top = heap[0];
          answer.push(top);
          heap[0] = heap[size - 1];
          size--;
          push({ say: size ? `Take out ${top.val}. The last number, ${heap[0].val}, moves to the top.` : `Take out ${top.val}. The heap is empty.`, vars: { size }, pseudoLine: [23, 24, 25, 26], cppLine: [37, 38, 39, 40] }, size ? [0] : []);
          let i = 0;
          while (2 * i + 1 < size) {
            let c = 2 * i + 1;
            if (c + 1 < size && heap[c + 1].val < heap[c].val) c++;
            if (heap[i].val <= heap[c].val) break;
            swap(i, c);
            push({ say: `${heap[c].val} is larger than its smaller child ${heap[i].val}. Swap them.`, vars: { size, i: c }, pseudoLine: [10, 11, 12, 13, 15, 16], cppLine: [18, 19, 20, 22, 25, 26] }, [c]);
            i = c;
          }
        }
        push({ say: answer.length ? `The numbers came out in order: ${answer.map((h) => h.val).join(', ')}.` : 'There were no numbers.', vars: { size }, pseudoLine: 27, cppLine: 42, result: answer.map((h) => h.val) });
        return steps;
      }
    }
  ],
  slips: [
    'Swapping with the larger child when sinking.',
    'Reading the second child without checking that it exists.',
    'Thinking that the list inside a heap is sorted. Only the first number is sure.'
  ],
  quiz: [
    {
      q: 'Which list is a min-heap?',
      choices: [
        { text: '[1, 5, 2, 9, 6]', why: '1 is above 5 and 2, and 5 is above 9 and 6. No child is smaller than its parent.', right: true },
        { text: '[1, 5, 2, 4, 6]', why: '4 is a child of 5 and smaller than it.' },
        { text: '[2, 1, 3, 4, 5]', why: '1 stands below 2.' }
      ]
    },
    {
      q: 'Where can the largest number of a min-heap be?',
      choices: [
        { text: 'At any place without children', why: 'It cannot stand above a smaller number.', right: true },
        { text: 'Always at the last position', why: 'It can be at any of the places without children.' },
        { text: 'At position $1$ or $2$', why: 'Those usually have children, which would then be smaller.' }
      ]
    },
    {
      q: 'You need the smallest number only once and never add anything. Is a heap worth it?',
      choices: [
        { text: 'It is not, one walk through the list is enough', why: 'A heap pays off when you add and take out again and again.', right: true },
        { text: 'It is, it finds it in one step', why: 'Building the heap has to read every number first.' },
        { text: 'It is, because the list gets sorted', why: 'Sorting is not needed to find the smallest.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log n)$',
    timeExplain: 'Each of the $n$ numbers goes in once and comes out once, and each move passes at most about $\\log_2 n$ levels.',
    space: '$O(n)$',
    spaceExplain: 'The heap holds all the numbers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/heaps-theory',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/heaps-and-priority-queues/introduction-to-heap'
  }
};
