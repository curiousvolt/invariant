// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

// The children of position i are at 2i + 1 and 2i + 2. The list and the tree show the same values.
const draw = (a, more = {}) => ({ layout: 'tree', directed: false, nodes: a.map((val, i) => ({ id: `t${i}`, val })), edges: a.map((_, i) => i).slice(1).map((i) => ({ from: `t${(i - 1) >> 1}`, to: `t${i}`, side: i % 2 ? 'L' : 'R' })), ...more });

const plan = [
  'procedure toMaxHeap(nums):',
  '  for start from n / 2 - 1 down to 0:',
  '    i = start',
  '    while 2 * i + 1 < n:',
  '      c = 2 * i + 1',
  '      if c + 1 < n and nums[c + 1] > nums[c]: c = c + 1',
  '      if nums[i] >= nums[c]: break',
  '      swap nums[i] and nums[c], i = c',
  '  return nums'
];

export default {
  slug: 'convert-min-heap-to-max-heap',
  topic: 'heaps',
  title: 'Convert Min Heap to Max Heap',
  summary: 'A list with different values is a min-heap: no value is larger than its children. Rearrange it inside the list so that it becomes a max-heap: no value is smaller than its children. The children of position $i$ are at $2i + 1$ and $2i + 2$.',
  defaultInput: { nums: [1, 3, 2, 7, 5, 6] },
  extraInputs: [{ nums: [4] }, { nums: [2, 5] }, { nums: [1, 2, 3] }, { nums: [1, 4, 2, 9, 6, 3, 8] }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const nums = [];
    for (const v of pool.slice(0, 1 + Math.floor(Math.random() * 8))) {
      let i = nums.push(v) - 1;
      while (i > 0 && nums[(i - 1) >> 1] > nums[i]) {
        const p = (i - 1) >> 1;
        [nums[p], nums[i]] = [nums[i], nums[p]];
        i = p;
      }
    }
    return { nums };
  },
  expected({ nums }) {
    // The same rule written as a recursion: both parts first, then let the top fall.
    const a = [...nums];
    const fall = (i) => {
      const kids = [2 * i + 1, 2 * i + 2].filter((c) => c < a.length);
      if (!kids.length) return;
      const c = kids.reduce((x, y) => (a[y] > a[x] ? y : x));
      if (a[c] > a[i]) {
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
    '    for (int& x : a) x = rand() % 50;',
    '    make_heap(a.begin(), a.end(), [](int x, int y) { return x > y; });',
    '    vector<int> b = toMaxHeap(a);',
    '    if (!is_heap(b.begin(), b.end())) return 1;',
    '    sort(a.begin(), a.end());',
    '    sort(b.begin(), b.end());',
    '    if (a != b) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The list is in order already, only in the wrong direction. Does that help at all?',
    uses: [
      { title: 'Forget what does not help', detail: 'You need not use the old order. Building anew costs only $O(n)$, and it cannot be done in less, for nearly all values may have to move.' },
      { title: 'One procedure, two directions', detail: 'Turn a comparison around, and a program for the smallest becomes one for the largest.' }
    ]
  },
  story: {
    title: 'New rules in the company',
    text: 'Until today the weakest person was the boss, from now on it shall be the strongest. You could fire everyone and hire them again one by one. It is easier to go from the bottom up: in each small team the strongest one becomes the boss. Then the teams above follow, where the boss may sink several levels. When you reach the top, the whole company follows the new rule.'
  },
  guessFirst: {
    question: 'Is it enough to reverse a min-heap, that is, to read the list backwards?',
    choices: ['It is not always', 'It always is', 'Only if the length is even'],
    correctIndex: 0,
    explanation: 'Read $[1, 5, 2, 6, 7, 3]$ backwards: $[3, 7, 6, 2, 5, 1]$. The top is $3$, and that is not the largest.'
  },
  onlyOneNote: 'You can also put all values into a new max-heap one by one. That takes $O(n \\log n)$ and a second list.',
  approaches: [
    {
      id: 'sink-from-below',
      name: 'Build a max-heap from the bottom up',
      wasteful: null,
      idea: 'Treat the list as if it had no order. Go backwards from the last parent and let each value sink, always to the side of the larger child.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <utility>',
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> toMaxHeap(vector<int> nums) {',
        '    int n = (int)nums.size();',
        '    for (int start = n / 2 - 1; start >= 0; start--) {',
        '        int i = start;',
        '        while (2 * i + 1 < n) {',
        '            int c = 2 * i + 1;',
        '            if (c + 1 < n && nums[c + 1] > nums[c]) {',
        '                c++;',
        '            }',
        '            if (nums[i] >= nums[c]) {',
        '                break;',
        '            }',
        '            swap(nums[i], nums[c]);',
        '            i = c;',
        '        }',
        '    }',
        '    return nums;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How much does the old order help?',
          answer: 'Not at all. Build a max-heap as from any list.',
          choices: [
            { text: 'It does not help', why: 'And it does no harm either.', right: true },
            { text: 'Only the top must be changed', why: 'Nearly every pair is the wrong way round.' },
            { text: 'Reading backwards is enough', why: 'That fails for many heaps.' }
          ],
          code: ['build a max-heap from the bottom up'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which positions are treated, and in which order?',
          answer: 'All parents, from the last one back to the top.',
          choices: [
            { text: 'Parents, from the back', why: 'So the parts below are done when a parent has its turn.', right: true },
            { text: 'Leaves, from the front', why: 'Leaves have nobody below them.' },
            { text: 'All positions, from the front', why: 'The parts below would not be max-heaps yet.' }
          ],
          code: ['for start from the last parent back to 0:', '  let the value at start sink'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What does a value do that is smaller than a child?',
          answer: 'It swaps with the larger child.',
          choices: [
            { text: 'Swap with the larger child', why: 'That one may stand above the other.', right: true },
            { text: 'Swap with the smaller child', why: 'That is the way of a min-heap.' },
            { text: 'Swap with the last value', why: 'That happens when the top is taken out.' }
          ],
          code: ['for start from the last parent back to 0:', '  while the value has a larger child:', '    swap it with the larger child'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why do you need `i` besides `start`?',
          answer: '`i` moves down with the value, `start` stays for the loop.',
          choices: [
            { text: '`i` follows the sinking value', why: 'It may go down several levels.', right: true },
            { text: '`i` counts the swaps', why: 'It is a position.' },
            { text: 'You do not need it', why: 'Without it the outer loop would lose its place.' }
          ],
          code: [...plan.slice(0, 4), '      c = the larger child of i', plan[6], plan[7], plan[8]],
          added: [0, 1, 2, 3, 4, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'Which comparisons differ from building a min-heap?',
          answer: 'Both: the choice of the child and the test for stopping.',
          choices: [
            { text: 'Both of them', why: 'Take the larger child, stop when the parent is not smaller.', right: true },
            { text: 'Only the choice of the child', why: 'Then the value would stop at the wrong time.' },
            { text: 'Only the test for stopping', why: 'Then the smaller child would move up.' }
          ],
          code: plan,
          added: [4, 5, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What if a parent has only one child?',
          answer: 'Then `c + 1 < n` fails, and that child is taken.',
          choices: [
            { text: 'The only child is taken', why: 'The test for $n$ keeps you inside the list.', right: true },
            { text: 'The parent is skipped', why: 'The child may be larger.' },
            { text: 'It cannot happen', why: 'It happens whenever the length is even.' }
          ],
          code: plan,
          added: [3, 5]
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
        if (from < 0) push([], { say: 'The list has a single value.', pseudoLine: [0, 1], cppLine: [4, 5, 6], ask: ask('What must change?', ['Nothing', 'It is a min-heap and a max-heap at once.', true], ['The sign of the value', 'Values stay as they are.'], ['The value moves to the end', 'It is at the end already.']) });
        else push([], { say: `A min-heap with ${a[0]} on top. The leaves, from position ${from + 1} on, need no work.`, pseudoLine: [0, 1], cppLine: [4, 5, 6] });
        for (let start = from; start >= 0; start--) {
          let i = start;
          push([i], { say: `Now position ${i} with the value ${a[i]}.`, pseudoLine: [1, 2], cppLine: [6, 7], vars: { start, i } });
          for (;;) {
            if (2 * i + 1 >= n) {
              push([i], { say: `${a[i]} has no children any more. It stays.`, pseudoLine: 3, cppLine: 8, vars: { start, i } });
              break;
            }
            let c = 2 * i + 1;
            const two = c + 1 < n;
            if (two && a[c + 1] > a[c]) c++;
            const stay = a[i] >= a[c];
            const o = { say: two ? `The children are ${a[2 * i + 1]} and ${a[2 * i + 2]}. The larger one is ${a[c]}.` : `The only child is ${a[c]}.`, pseudoLine: [4, 5], cppLine: [9, 10, ...(c === 2 * i + 2 ? [11] : [])], vars: { start, i, c } };
            if (asks < 3 && (two || start === 0)) {
              asks++;
              o.ask = ask(`What does ${a[i]} do?`, [stay ? 'It stays' : `It swaps with ${a[c]}`, stay ? 'Nothing below it is larger.' : 'That is the larger child, and it is larger than the parent.', true], [stay ? `It swaps with ${a[c]}` : 'It stays', stay ? `${a[c]} is not larger.` : `${a[c]} is larger and must be above.`], [two ? `It swaps with ${a[4 * i + 3 - c]}` : 'It goes to the end of the list', two ? 'That is the smaller child.' : 'A value only swaps with its children.']);
            }
            push([i, c], o);
            if (stay) {
              push([i], { say: `${a[i]} is larger than ${a[c]}. It stays.`, pseudoLine: 6, cppLine: [13, 14], vars: { start, i, c } });
              break;
            }
            [a[i], a[c]] = [a[c], a[i]];
            push([i, c], { say: `Swap ${a[c]} and ${a[i]}. Go on with position ${c}.`, pseudoLine: 7, cppLine: [16, 17], vars: { start, i: c } });
            i = c;
          }
          done.add(start);
        }
        push([], { say: `Now ${a[0]}, the largest value, is on top, and no parent is smaller than its children.`, pseudoLine: 8, cppLine: 20, result: [...a] });
        return steps;
      }
    }
  ],
  slips: [
    'Only reversing the list.',
    'Changing one of the two comparisons and forgetting the other.',
    'Starting at the top instead of at the last parent.'
  ],
  quiz: [
    {
      q: 'Which values of a min-heap can end up on top of the max-heap?',
      choices: [
        { text: 'Only the largest, which was in a leaf', why: 'The top of a max-heap is always the largest.', right: true },
        { text: 'The last one in the list', why: 'The last one need not be the largest.' },
        { text: 'One of the children of the old top', why: 'They are among the smaller ones, unless the heap is tiny.' }
      ]
    },
    {
      q: 'How long does it take?',
      choices: [
        { text: '$O(n)$', why: 'It is the same as building a heap from any list.', right: true },
        { text: '$O(\\log n)$', why: 'Nearly all values may have to move.' },
        { text: '$O(n^2)$', why: 'Each value sinks at most $\\log n$ levels.' }
      ]
    },
    {
      q: 'What else would turn a min-heap into something that works like a max-heap?',
      choices: [
        { text: 'Putting a minus sign on all values and building again', why: 'Then the smallest is the largest old value.', right: true },
        { text: 'Putting a minus sign on all values and leaving the places', why: 'Then the parents are larger, not smaller, than their children; that is a max-heap of other numbers.' },
        { text: 'Adding $1$ to all values', why: 'That does not change the order.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'The ways down of all values together are shorter than $n$ steps.',
    space: '$O(1)$',
    spaceExplain: 'Swaps inside the list.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/convert-min-heap-to-max-heap',
    blog: null
  }
};
