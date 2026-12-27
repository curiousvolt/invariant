// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

// The children of position i are at 2i + 1 and 2i + 2. The list and the tree show the same values.
const draw = (a, more = {}) => ({ layout: 'tree', directed: false, nodes: a.map((val, i) => ({ id: `t${i}`, val })), edges: a.map((_, i) => i).slice(1).map((i) => ({ from: `t${(i - 1) >> 1}`, to: `t${i}`, side: i % 2 ? 'L' : 'R' })), ...more });

const plan = [
  'procedure buildHeap(nums):',
  '  for i from n / 2 - 1 down to 0:',
  '    sink(nums, i)',
  '  return nums',
  '',
  'procedure sink(nums, i):',
  '  while 2 * i + 1 < n:',
  '    c = 2 * i + 1',
  '    if c + 1 < n and nums[c + 1] < nums[c]: c = c + 1',
  '    if nums[i] <= nums[c]: return',
  '    swap nums[i] and nums[c], i = c'
];

export default {
  slug: 'build-heap-from-a-given-array',
  topic: 'heaps',
  title: 'Build heap from a given Array',
  summary: 'Rearrange a list so that it becomes a min-heap: no value is larger than its children. The children of position $i$ are at $2i + 1$ and $2i + 2$. Work inside the list. If both children are equal, sink to the left one.',
  defaultInput: { nums: [9, 6, 8, 2, 5, 1, 3] },
  extraInputs: [{ nums: [4] }, { nums: [2, 1] }, { nums: [1, 2, 3, 4] }, { nums: [5, 5, 1, 1] }],
  makeInput() {
    const n = 1 + Math.floor(Math.random() * 8);
    return { nums: Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 20)) };
  },
  expected({ nums }) {
    // The same rule written as a recursion: both parts first, then let the top fall.
    const a = [...nums];
    const fall = (i) => {
      const kids = [2 * i + 1, 2 * i + 2].filter((c) => c < a.length);
      if (!kids.length) return;
      const c = kids.reduce((x, y) => (a[y] < a[x] ? y : x));
      if (a[c] < a[i]) {
        [a[i], a[c]] = [a[c], a[i]];
        fall(c);
      }
    };
    const make = (i) => {
      if (i >= a.length) return;
      make(2 * i + 1);
      make(2 * i + 2);
      fall(i);
    };
    make(0);
    return a;
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 3000; ++t) {',
    '    vector<int> a(rand() % 40);',
    '    for (int& x : a) x = rand() % 50 - 10;',
    '    vector<int> b = buildHeap(a);',
    '    for (size_t i = 1; i < b.size(); ++i) if (b[(i - 1) / 2] > b[i]) return 1;',
    '    sort(a.begin(), a.end());',
    '    sort(b.begin(), b.end());',
    '    if (a != b) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You could add the values to a heap one by one. Starting from the bottom is faster, and it needs no second list.',
    uses: [
      { title: 'The start of heap sort', detail: 'Heap sort first turns the whole list into a heap in this way.' },
      { title: 'Most have a short way', detail: 'Half of the nodes are leaves and do nothing. Only a few nodes near the top have a long way down.' }
    ]
  },
  story: {
    title: 'Small teams first',
    text: 'In a heap each boss holds a smaller number than the team below. Start with the smallest teams at the bottom. In each one, the boss compares with the team, and if someone below is smaller, they swap. Then go up to the next larger teams. Their lower parts are in order already, so only the boss may have to sink down. When you reach the very top, everything is in order.'
  },
  guessFirst: {
    question: 'A list has $7$ values. How many of them have children?',
    choices: ['$3$', '$7$', '$4$'],
    correctIndex: 0,
    explanation: 'Positions $0, 1, 2$. The other four are leaves.'
  },
  onlyOneNote: 'Inserting one by one also gives a heap, in $O(n \\log n)$. The heap may then look different, for a list can be arranged as a heap in many ways.',
  approaches: [
    {
      id: 'bottom-up',
      name: 'Let nodes sink, from the bottom up',
      wasteful: null,
      idea: 'Go backwards from the last node with children to the root. Let each one sink until both its children are not smaller.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <utility>',
        '#include <vector>',
        'using namespace std;',
        '',
        'void sink(vector<int>& nums, int i) {',
        '    int n = (int)nums.size();',
        '    while (2 * i + 1 < n) {',
        '        int c = 2 * i + 1;',
        '        if (c + 1 < n && nums[c + 1] < nums[c]) {',
        '            c++;',
        '        }',
        '        if (nums[i] <= nums[c]) {',
        '            return;',
        '        }',
        '        swap(nums[i], nums[c]);',
        '        i = c;',
        '    }',
        '}',
        '',
        'vector<int> buildHeap(vector<int> nums) {',
        '    int n = (int)nums.size();',
        '    for (int i = n / 2 - 1; i >= 0; i--) {',
        '        sink(nums, i);',
        '    }',
        '    return nums;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What must hold in the end?',
          answer: 'No parent is larger than its children.',
          choices: [
            { text: 'Each parent is not larger than its children', why: 'So the smallest value is at the top.', right: true },
            { text: 'The list is sorted', why: 'A sorted list is a heap, but a heap need not be sorted.' },
            { text: 'Left children are smaller than right ones', why: 'That is not asked for.' }
          ],
          code: ['repair small parts first, then larger ones'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'In which order are the nodes treated?',
          answer: 'From the last parent back to the root.',
          choices: [
            { text: 'From the back to the front', why: 'Then everything below a node is in order when its turn comes.', right: true },
            { text: 'From the root down', why: 'The parts below would not be heaps yet.' },
            { text: 'In sorted order', why: 'The place matters, not the value.' }
          ],
          code: ['for each parent, from the last one back to the root:', '  let it sink to its place'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How does a node sink?',
          answer: 'It swaps with its smaller child as long as that one is smaller.',
          choices: [
            { text: 'Swap with the smaller child', why: 'That one then fits above the other child.', right: true },
            { text: 'Swap with any child', why: 'The larger child above the smaller one breaks the rule.' },
            { text: 'Swap with the parent', why: 'That would be rising.' }
          ],
          code: ['for each parent, from the last one back to the root:', '  sink: while a child is smaller:', '    swap with the smaller child'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store while a node sinks?',
          answer: 'Its position `i` and the position `c` of its smaller child.',
          choices: [
            { text: 'Two positions', why: 'The values stay in the list.', right: true },
            { text: 'A second list', why: 'Everything happens inside the list.' },
            { text: 'The way back up', why: 'A node only goes down.' }
          ],
          code: [...plan.slice(0, 7), '    c = position of the smaller child of i', plan[9], plan[10]],
          added: [0, 1, 2, 3, 5, 6, 7, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'When may a node stop sinking?',
          answer: 'When it is not larger than its smaller child.',
          choices: [
            { text: '`nums[i] <= nums[c]`', why: 'Then it is not larger than the other child either.', right: true },
            { text: 'After one swap', why: 'It may have to go further down.' },
            { text: 'Only at a leaf', why: 'It often fits earlier.' }
          ],
          code: plan,
          added: [7, 8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why start at `n / 2 - 1`?',
          answer: 'That is the last position with a child.',
          choices: [
            { text: 'All positions after it are leaves', why: 'A leaf is a heap by itself.', right: true },
            { text: 'It is the middle value', why: 'It is about places, not values.' },
            { text: 'To skip the first half', why: 'The second half is skipped.' }
          ],
          code: plan,
          added: [1, 6]
        }
      ],
      generateSteps({ nums }) {
        const steps = [];
        const a = [...nums];
        const n = a.length;
        const done = new Set();
        let asks = 0;
        const push = (on, o) => steps.push({ items: a.map((val, id) => ({ id, val })), active: on, graph: draw(a, { active: on.map((i) => `t${i}`), done: [...done].map((i) => `t${i}`) }), vars: {}, ...o });
        const from = Math.floor(n / 2) - 1;
        for (let i = from + 1; i < n; i++) done.add(i);
        const start = { say: `Positions ${from + 1} to ${n - 1} are leaves. They need no work.`, pseudoLine: [0, 1], cppLine: [19, 20, 21] };
        if (from < 0) {
          push([], { ...start, say: 'The list has a single value.', ask: ask('Is it a heap?', ['It is', 'It has no children that could be smaller.', true], ['It is not', 'Nothing breaks the rule.'], ['It needs one swap', 'There is nobody to swap with.']) });
        } else push([], { ...start, ask: ask('At which position do you start?', [`${from}`, 'It is the last one with a child.', true], [`${n}`, 'There is no such position.'], [`${from + 1}`, `It is a leaf, for position ${2 * (from + 1) + 1} does not exist.`]) });
        for (let start = from; start >= 0; start--) {
          let i = start;
          push([i], { say: `Now position ${i} with the value ${a[i]}. Everything below is in order.`, pseudoLine: [1, 2], cppLine: [21, 22], vars: { i } });
          for (;;) {
            if (2 * i + 1 >= n) {
              push([i], { say: `${a[i]} has no children any more. It stays.`, pseudoLine: 6, cppLine: 6, vars: { i } });
              break;
            }
            let c = 2 * i + 1;
            const two = c + 1 < n;
            if (two && a[c + 1] < a[c]) c++;
            const stay = a[i] <= a[c];
            const o = { say: two ? `The children are ${a[2 * i + 1]} and ${a[2 * i + 2]}. ${a[2 * i + 1] === a[2 * i + 2] ? 'They are equal, take the left one' : `The smaller one is ${a[c]}`}.` : `The only child is ${a[c]}.`, pseudoLine: [7, 8], cppLine: [7, 8, ...(c === 2 * i + 2 ? [9] : [])], vars: { i, c } };
            if (asks < 2 && n > 2) {
              asks++;
              const other = two ? a[4 * i + 3 - c] : null;
              o.ask = ask(`What happens with ${a[i]}?`, [stay ? 'It stays' : `It swaps with ${a[c]}`, stay ? 'Nothing below it is smaller.' : 'That is the smallest of them, so it belongs on top.', true], [stay ? `It swaps with ${a[c]}` : 'It stays', stay ? `${a[c]} is not smaller.` : `${a[c]} is smaller and must be above.`], [!stay && other !== null && other !== a[c] ? `It swaps with ${other}` : 'It goes to the end of the list', !stay && other !== null && other !== a[c] ? `Then ${other} would stand above ${a[c]}.` : 'A node only swaps with its children.']);
            }
            push([i, c], o);
            if (stay) {
              push([i], { say: `${a[i]} is not larger than ${a[c]}. It stays.`, pseudoLine: 9, cppLine: [11, 12], vars: { i, c } });
              break;
            }
            [a[i], a[c]] = [a[c], a[i]];
            push([i, c], { say: `Swap ${a[c]} and ${a[i]}. Go on with position ${c}.`, pseudoLine: 10, cppLine: [14, 15], vars: { i: c, c } });
            i = c;
          }
          done.add(start);
        }
        push([], { say: 'No parent is larger than its children. The list is a heap.', pseudoLine: 3, cppLine: 24, result: [...a] });
        return steps;
      }
    }
  ],
  slips: [
    'Going from the front to the back. Then nodes sink into parts that are not in order yet.',
    'Swapping with the larger child.',
    'Forgetting that the last parent may have only one child.'
  ],
  quiz: [
    {
      q: 'Why is this $O(n)$ and not $O(n \\log n)$?',
      choices: [
        { text: 'Most nodes are near the bottom and can sink only a little', why: 'All ways down together add up to less than $n$ steps.', right: true },
        { text: 'Only half of the nodes are treated', why: 'Half of $n \\log n$ would still be $O(n \\log n)$.' },
        { text: 'No node ever sinks', why: 'Some sink all the way down.' }
      ]
    },
    {
      q: 'What changes for a max-heap?',
      choices: [
        { text: 'Compare the other way and take the larger child', why: 'Everything else stays the same.', right: true },
        { text: 'Start at the root', why: 'The order from the back is still right.' },
        { text: 'The positions of the children', why: 'They do not depend on the kind of heap.' }
      ]
    },
    {
      q: 'Is a list that rises already a min-heap?',
      choices: [
        { text: 'It is', why: 'Children stand further back, so they are not smaller.', right: true },
        { text: 'It is not', why: 'A parent is never larger than something behind it.' },
        { text: 'Only if its length is odd', why: 'The length does not matter.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'The ways down of all nodes together are shorter than $n$ steps.',
    space: '$O(1)$',
    spaceExplain: 'Swaps inside the list.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/build-heap-from-a-given-array',
    blog: null
  }
};
