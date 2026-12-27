// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

// The children of position i are at 2i + 1 and 2i + 2. Only the first `size` values still belong to the heap.
const draw = (a, size, more = {}) => ({ layout: 'tree', directed: false, nodes: a.slice(0, size).map((val, i) => ({ id: `t${i}`, val })), edges: a.slice(0, size).map((_, i) => i).slice(1).map((i) => ({ from: `t${(i - 1) >> 1}`, to: `t${i}`, side: i % 2 ? 'L' : 'R' })), ...more });

const plan = [
  'procedure heapSort(nums):',
  '  for i from n / 2 - 1 down to 0: sink(nums, i, n)',
  '  for last from n - 1 down to 1:',
  '    swap nums[0] and nums[last]',
  '    sink(nums, 0, last)',
  '  return nums',
  '',
  'procedure sink(nums, i, size):',
  '  while 2 * i + 1 < size:',
  '    c = 2 * i + 1',
  '    if c + 1 < size and nums[c + 1] > nums[c]: c = c + 1',
  '    if nums[i] >= nums[c]: return',
  '    swap nums[i] and nums[c], i = c'
];

export default {
  slug: 'heap-sort',
  topic: 'heaps',
  title: 'Heap Sort',
  summary: 'Sort a list from small to large with the help of a max-heap, inside the list and without a second one.',
  defaultInput: { nums: [4, 10, 3, 5, 1] },
  extraInputs: [{ nums: [7] }, { nums: [2, 1] }, { nums: [1, 2, 3, 4] }, { nums: [5, 5, 5] }],
  makeInput() {
    const n = 1 + Math.floor(Math.random() * 7);
    return { nums: Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 20)) };
  },
  expected({ nums }) {
    return [...nums].sort((x, y) => x - y);
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 3000; ++t) {',
    '    vector<int> a(rand() % 40);',
    '    for (int& x : a) x = rand() % 60 - 20;',
    '    vector<int> b = heapSort(a);',
    '    sort(a.begin(), a.end());',
    '    if (a != b) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A heap hands you the largest value again and again. Put each one where it belongs, and the list is sorted.',
    uses: [
      { title: 'Sorting with little memory', detail: 'It needs no second list, and even in the worst case it takes only $O(n \\log n)$.' },
      { title: 'One list, two areas', detail: 'The heap gets smaller at the end, and the sorted part grows in the free place.' }
    ]
  },
  story: {
    title: 'The winner leaves the field',
    text: 'All players stand in a max-heap, and the strongest one is on top. This one gets the last place in the row for good. For that, the last player of the heap goes to the top. The new one there is probably too weak, so this player sinks until the next strongest is on top. The heap is now one smaller. That one gets the last free place, and so on. In the end the players stand in the row from weak to strong.'
  },
  guessFirst: {
    question: 'You want to sort from small to large. Why a max-heap and not a min-heap?',
    choices: ['The largest value goes to the end, where the heap gives up a place', 'A max-heap is faster to build', 'It makes no difference'],
    correctIndex: 0,
    explanation: 'With a min-heap the smallest would be on top, but the free place is at the end.'
  },
  onlyOneNote: 'Merge sort and quick sort are other ways with about $n \\log n$ steps. They have their own lessons.',
  approaches: [
    {
      id: 'max-heap-inside',
      name: 'Max-heap inside the list',
      wasteful: null,
      idea: 'Build a max-heap. Swap the top with the last value of the heap, make the heap one smaller, and let the new top sink. Repeat.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <utility>',
        '#include <vector>',
        'using namespace std;',
        '',
        'void sink(vector<int>& nums, int i, int size) {',
        '    while (2 * i + 1 < size) {',
        '        int c = 2 * i + 1;',
        '        if (c + 1 < size && nums[c + 1] > nums[c]) {',
        '            c++;',
        '        }',
        '        if (nums[i] >= nums[c]) {',
        '            return;',
        '        }',
        '        swap(nums[i], nums[c]);',
        '        i = c;',
        '    }',
        '}',
        '',
        'vector<int> heapSort(vector<int> nums) {',
        '    int n = (int)nums.size();',
        '    for (int i = n / 2 - 1; i >= 0; i--) {',
        '        sink(nums, i, n);',
        '    }',
        '    for (int last = n - 1; last > 0; last--) {',
        '        swap(nums[0], nums[last]);',
        '        sink(nums, 0, last);',
        '    }',
        '    return nums;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does the heap do for you?',
          answer: 'It gives you the largest value that is left.',
          choices: [
            { text: 'It gives the largest value left', why: 'Again and again, each time in $\\log n$ steps.', right: true },
            { text: 'It sorts the list by itself', why: 'A heap is not a sorted list.' },
            { text: 'It finds the middle value', why: 'That is an idea of quick sort.' }
          ],
          code: ['take the largest, put it at the end, repeat with the rest'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats after the heap is built?',
          answer: 'The largest one goes to the last place, and the heap gets smaller.',
          choices: [
            { text: 'Top to the last place, heap one smaller', why: 'After $n - 1$ rounds all are in place.', right: true },
            { text: 'Build a new heap each time', why: 'Letting one value sink is enough.' },
            { text: 'Swap neighbours', why: 'That is bubble sort.' }
          ],
          code: ['build a max-heap', 'for last from n - 1 down to 1:', '  put the largest at last', '  repair the smaller heap'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The top and the last value have been swapped. What is wrong now?',
          answer: 'Only the new top may be too small.',
          choices: [
            { text: 'Only the top', why: 'Everything below is still in order, so one sinking is enough.', right: true },
            { text: 'The whole heap', why: 'All other values stand where they were.' },
            { text: 'Nothing', why: 'The value from the end is often small.' }
          ],
          code: ['build a max-heap', plan[2], plan[3], '    let the new top sink', plan[5]],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does `last` tell you?',
          answer: 'Where the heap ends and the sorted part begins.',
          choices: [
            { text: 'The border between heap and sorted part', why: 'It moves one place to the left in each round.', right: true },
            { text: 'The largest value', why: 'It is a position.' },
            { text: 'The number of swaps', why: 'Sinking makes more swaps than that.' }
          ],
          code: [...plan.slice(0, 6), '', 'sink: swap with the larger child as long as it is larger, but stay inside the heap'],
          added: [0, 1, 4, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why does `sink` need `size`?',
          answer: 'Values behind the border are finished and must not be touched.',
          choices: [
            { text: 'To leave the sorted part alone', why: 'Otherwise the large ones would come back up at once.', right: true },
            { text: 'To count the values', why: 'It only sets a limit.' },
            { text: 'To save memory', why: 'The list stays as long as it is.' }
          ],
          code: plan,
          added: [7, 8, 9, 10, 11, 12]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why does the loop stop at `last = 1`?',
          answer: 'A single value left is the smallest and stands in its place.',
          choices: [
            { text: 'One value left is in place already', why: 'It is at position $0$.', right: true },
            { text: 'Position $0$ is not used', why: 'It holds the smallest value in the end.' },
            { text: 'By mistake', why: 'One more round would swap a value with itself.' }
          ],
          code: plan,
          added: [2]
        }
      ],
      generateSteps({ nums }) {
        const steps = [];
        const a = [...nums];
        const n = a.length;
        let size = n;
        let asks = 0;
        const push = (on, o) => steps.push({ items: a.map((val, id) => ({ id, val })), active: on, sorted: Array.from({ length: n - size }, (_, k) => size + k), ...(size ? { graph: draw(a, size, { active: on.filter((i) => i < size).map((i) => `t${i}`) }) } : {}), vars: { size }, ...o });
        const sink = (i) => {
          const way = [];
          for (;;) {
            let c = 2 * i + 1;
            if (c >= size) return way;
            if (c + 1 < size && a[c + 1] > a[c]) c++;
            if (a[i] >= a[c]) return way;
            [a[i], a[c]] = [a[c], a[i]];
            way.push(a[i]);
            i = c;
          }
        };
        if (n === 1) {
          push([0], { say: 'There is one value.', pseudoLine: [1, 2], cppLine: [19, 20, 23], ask: ask('How many rounds does the loop take?', ['0', 'One value is sorted already.', true], ['1', 'The loop starts at last = 0 and ends at once.'], ['2', 'There is nothing to swap.']) });
          size = 0;
          push([], { say: 'It is sorted.', pseudoLine: 5, cppLine: 27, result: [...a] });
          return steps;
        }
        push([], { say: 'The list as a tree. First make it a max-heap.', pseudoLine: [0, 1], cppLine: [18, 19] });
        for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
          const v = a[i];
          const way = sink(i);
          push([i], { say: way.length ? `Position ${i}: ${v} sinks, ${way.join(' and ')} ${way.length === 1 ? 'moves' : 'move'} up.` : `Position ${i}: ${v} is not smaller than its children. It stays.`, pseudoLine: way.length ? [1, 11, 12] : [1, 11], cppLine: way.length ? [20, 21, 13, 14] : [20, 21, 10, 11] });
        }
        for (let last = n - 1; last > 0; last--) {
          const o = { say: `The heap holds the first ${size} values. The largest one, ${a[0]}, is on top.`, pseudoLine: 2, cppLine: 23 };
          if (asks < 2) {
            asks++;
            o.ask = ask(`Where does ${a[0]} belong in the sorted list?`, [`At position ${last}`, 'It is the largest of all that are left.', true], ['At position 0', 'The smallest one belongs there.'], [`At position ${last + 1}`, last + 1 < n ? 'A larger one is there already.' : 'The list has no such position.']);
          }
          push([0, last], { ...o, vars: { size, last } });
          [a[0], a[last]] = [a[last], a[0]];
          size = last;
          push([0], { say: `Swap it with ${a[0]}, the last one of the heap. ${a[last]} is done, and the heap is one smaller.`, pseudoLine: 3, cppLine: 24, vars: { size, last } });
          const v = a[0];
          const p = { say: `Now ${v} is on top. ${size > 1 ? `Below it: ${a.slice(1, Math.min(3, size)).join(' and ')}.` : 'It is the only one left.'}`, pseudoLine: [4, 8], cppLine: [25, 5], vars: { size, last } };
          if (asks === 2 && size > 1) {
            asks++;
            const c = size > 2 && a[2] > a[1] ? 2 : 1;
            const stay = v >= a[c];
            p.ask = ask('What happens?', [stay ? `${v} stays` : `${a[c]} moves up`, stay ? 'Nobody below it is larger.' : 'It is the larger one and belongs above.', true], [stay ? 'It sinks one level' : `${v} stays`, stay ? 'Both values below are small enough.' : `${a[c]} is larger.`], [`${a[last]} comes back`, 'It is behind the border and stays there.']);
          }
          push([0], p);
          const way = sink(0);
          push([], { say: way.length ? `${v} sinks, ${way.join(' and ')} ${way.length === 1 ? 'moves' : 'move'} up. The rest is a max-heap again.` : `${v} stays. The rest is a max-heap.`, pseudoLine: way.length ? [4, 12] : 4, cppLine: way.length ? [25, 13, 14] : 25, vars: { size, last } });
        }
        size = 0;
        push([], { say: 'All values are in their places. The list is sorted.', pseudoLine: 5, cppLine: 27, result: [...a] });
        return steps;
      }
    }
  ],
  slips: [
    'Using a min-heap. Then the list ends up from large to small.',
    'Letting values sink into the sorted part. The limit must be `last`, not `n`.',
    'Building the whole heap anew in each round. That takes $O(n^2)$.'
  ],
  quiz: [
    {
      q: 'Do equal values keep their order?',
      choices: [
        { text: 'Not always', why: 'Swaps over long distances can turn them around.', right: true },
        { text: 'Always', why: 'That is so for merge sort, but not here.' },
        { text: 'Only if the list is short', why: 'It can go wrong with three values already.' }
      ]
    },
    {
      q: 'What is an advantage over merge sort?',
      choices: [
        { text: 'It needs no second list', why: 'Everything happens inside the list.', right: true },
        { text: 'It needs fewer steps for sorted lists', why: 'It takes about $n \\log n$ steps there, too.' },
        { text: 'It keeps equal values in order', why: 'That is an advantage of merge sort.' }
      ]
    },
    {
      q: 'The list has $n$ values. How many rounds does the second loop take?',
      choices: [
        { text: '$n - 1$', why: 'The last value left needs no round.', right: true },
        { text: '$n / 2$', why: 'That is the number of rounds for building.' },
        { text: '$\\log n$', why: 'That is the longest way down in one round.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log n)$',
    timeExplain: 'Building takes $O(n)$. Then $n - 1$ values sink at most $\\log n$ levels each.',
    space: '$O(1)$',
    spaceExplain: 'Swaps inside the list.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/heap-sort',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/heaps-and-priority-queues/heap-sort'
  }
};
