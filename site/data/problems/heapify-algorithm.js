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

// A min-heap with different values: sorted numbers, then a few parent-child swaps that keep the rule.
const smallHeap = (n) => {
  const pool = [];
  while (pool.length < n) {
    const v = 1 + Math.floor(Math.random() * 40);
    if (!pool.includes(v)) pool.push(v);
  }
  const heap = [];
  for (const v of pool) {
    let i = heap.push(v) - 1;
    while (i > 0 && heap[(i - 1) >> 1] > heap[i]) {
      const p = (i - 1) >> 1;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  }
  return heap;
};

export default {
  slug: 'heapify-algorithm',
  topic: 'heaps',
  title: 'Heapify Algorithm',
  summary: 'A list is a min-heap: no parent is larger than its children. One value at a given position is replaced by a new one. Repair the list so that it is a min-heap again.',
  defaultInput: { nums: [2, 6, 4, 9, 7, 5, 12], ind: 0, val: 10 },
  extraInputs: [{ nums: [2, 6, 4, 9, 7, 5, 12], ind: 6, val: 1 }, { nums: [5], ind: 0, val: 3 }, { nums: [1, 4, 6], ind: 1, val: 5 }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 3);
    const nums = smallHeap(n);
    let val = 1 + Math.floor(Math.random() * 45);
    while (nums.includes(val)) val = 1 + Math.floor(Math.random() * 45);
    return { nums, ind: Math.floor(Math.random() * n), val };
  },
  expected({ nums, ind, val }) {
    // the values above the place move down, or the smaller children move up, until the new value fits
    const a = [...nums];
    const way = [ind];
    if (val < nums[ind]) {
      while (way[0] > 0 && nums[(way[0] - 1) >> 1] > val) way.unshift((way[0] - 1) >> 1);
      for (let k = way.length - 1; k > 0; k--) a[way[k]] = nums[way[k - 1]];
      a[way[0]] = val;
    } else {
      for (;;) {
        const kids = [2 * way[way.length - 1] + 1, 2 * way[way.length - 1] + 2].filter((j) => j < nums.length && nums[j] < val).sort((x, y) => nums[x] - nums[y]);
        if (!kids.length) break;
        way.push(kids[0]);
      }
      for (let k = 1; k < way.length; k++) a[way[k - 1]] = nums[way[k]];
      a[way[way.length - 1]] = val;
    }
    return a;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <algorithm>',
    'int main() {',
    '  for (int t = 0; t < 600; ++t) {',
    '    int n = 1 + rand() % 25;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = rand() % 60;',
    '    sort(a.begin(), a.end());',
    '    int ind = rand() % n, val = rand() % 60;',
    '    vector<int> want = a;',
    '    want[ind] = val;',
    '    vector<int> got = replaceAt(a, ind, val);',
    '    if ((int)got.size() != n) return 1;',
    '    for (int i = 1; i < n; ++i) if (got[(i - 1) / 2] > got[i]) return 1;',
    '    sort(got.begin(), got.end());',
    '    sort(want.begin(), want.end());',
    '    if (got != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'When one value in a heap goes wrong, the trouble lies on a single path. Everything else may stay where it is.',
    uses: [
      { title: 'A task becomes more urgent', detail: 'In a waiting line sorted by urgency, one patient suddenly gets worse and has to move forward.' },
      { title: 'Shortest ways', detail: 'When a shorter way to a place is found, its entry in the heap gets a smaller number and rises.' }
    ]
  },
  story: {
    title: 'Up or down, never both',
    text: 'The new value can be wrong in one of two ways. It is smaller than its parent, then it must rise. Or it is larger than a child, then it must sink. It cannot be both. If it is smaller than its parent, it is also smaller than its children, because they were not smaller than the parent before.'
  },
  guessFirst: {
    question: 'In a heap with a million values, one value is changed. About how many swaps can it take at most?',
    choices: ['About a million', 'About $20$', 'Exactly one'],
    correctIndex: 1,
    explanation: 'The value moves along one path between the top and the bottom. A heap with a million values has about $20$ levels.'
  },
  onlyOneNote: 'Sorting the list or building the heap anew would work too, but both touch every value. The repair along one path is the point of a heap.',
  approaches: [
    {
      id: 'repair',
      name: 'Rise or sink',
      wasteful: null,
      idea: 'Write the new value. As long as it is smaller than its parent, swap the two. Otherwise, as long as it is larger than its smaller child, swap those two.',
      hasCallStack: false,
      pseudo: [
        'procedure rise(nums, i):',
        '  while i > 0 and nums[(i - 1) / 2] > nums[i]:',
        '    p = (i - 1) / 2',
        '    swap nums[p] and nums[i]',
        '    i = p',
        'procedure sink(nums, i):',
        '  n = length of nums',
        '  while 2 * i + 1 < n:',
        '    c = 2 * i + 1',
        '    if c + 1 < n and nums[c + 1] < nums[c]:',
        '      c = c + 1',
        '    if nums[i] <= nums[c]:',
        '      break',
        '    swap nums[i] and nums[c]',
        '    i = c',
        'procedure replaceAt(nums, ind, val):',
        '  old = nums[ind]',
        '  nums[ind] = val',
        '  if val < old:',
        '    rise(nums, ind)',
        '  else:',
        '    sink(nums, ind)',
        '  return nums'
      ],
      cpp: [
        '#include <vector>',
        '#include <utility>',
        'using namespace std;',
        '',
        'void rise(vector<int>& nums, int i) {',
        '    while (i > 0 && nums[(i - 1) / 2] > nums[i]) {',
        '        int p = (i - 1) / 2;',
        '        swap(nums[p], nums[i]);',
        '        i = p;',
        '    }',
        '}',
        '',
        'void sink(vector<int>& nums, int i) {',
        '    int n = nums.size();',
        '    while (2 * i + 1 < n) {',
        '        int c = 2 * i + 1;',
        '        if (c + 1 < n && nums[c + 1] < nums[c]) {',
        '            c++;',
        '        }',
        '        if (nums[i] <= nums[c]) {',
        '            break;',
        '        }',
        '        swap(nums[i], nums[c]);',
        '        i = c;',
        '    }',
        '}',
        '',
        'vector<int> replaceAt(vector<int> nums, int ind, int val) {',
        '    int old = nums[ind];',
        '    nums[ind] = val;',
        '    if (val < old) {',
        '        rise(nums, ind);',
        '    } else {',
        '        sink(nums, ind);',
        '    }',
        '    return nums;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Only one value has changed. Which pairs of parent and child can now break the rule?',
          answer: 'Only those with this value: the pair with its parent and the pairs with its children.',
          choices: [
            { text: 'The pairs in which the changed value takes part', why: 'All other pairs are as they were.', right: true },
            { text: 'Every pair in the heap', why: 'The others have not changed.' },
            { text: 'Only the pair at the top', why: 'The change may be anywhere.' }
          ],
          code: ['write the new value and move it up or down until it fits'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats while the value moves?',
          answer: 'Compare it with its neighbour on the path, and swap if they stand the wrong way round.',
          choices: [
            { text: 'Compare and swap, one level at a time', why: 'After each swap only one new pair has to be looked at.', right: true },
            { text: 'Sort the whole path', why: 'One value moving along it is enough.' },
            { text: 'Compare it with all values on its level', why: 'Neighbours on the same level have no order.' }
          ],
          code: ['write the new value', 'while it stands wrong: swap it with its parent or with a child'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The value has to sink and both children are smaller. With which one do you swap?',
          answer: 'With the smaller child. It becomes the parent of the other one.',
          choices: [
            { text: 'The smaller child', why: 'It must not be larger than its brother, which it will stand above.', right: true },
            { text: 'The larger child', why: 'Then a larger value would stand above a smaller one.' },
            { text: 'Always the left one', why: 'That is wrong whenever the right one is smaller.' }
          ],
          code: ['procedure rise(nums, i):', '  while i > 0 and nums[(i - 1) / 2] > nums[i]:', '    p = (i - 1) / 2', '    swap nums[p] and nums[i]', '    i = p', 'while it is larger than its smaller child: swap them'],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Where are the parent and the children of position $i$ in the list?',
          answer: 'The parent at `(i - 1) / 2`, the children at `2 * i + 1` and `2 * i + 2`.',
          choices: [
            { text: 'Parent `(i - 1) / 2`, children `2i + 1` and `2i + 2`', why: 'So the tree needs no arrows.', right: true },
            { text: 'Parent `i - 1`, children `i + 1` and `i + 2`', why: 'These are neighbours in the list, not in the tree.' },
            { text: 'Parent `i / 2`, children `2i` and `2i + 1`', why: 'That fits lists that start counting at $1$.' }
          ],
          code: ['procedure rise(nums, i):', '  while i > 0 and nums[(i - 1) / 2] > nums[i]:', '    p = (i - 1) / 2', '    swap nums[p] and nums[i]', '    i = p', 'procedure sink(nums, i):', '  n = length of nums', '  while 2 * i + 1 < n:', '    c = 2 * i + 1', '    if c + 1 < n and nums[c + 1] < nums[c]:', '      c = c + 1', '    if nums[i] <= nums[c]:', '      break', '    swap nums[i] and nums[c]', '    i = c'],
          added: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14]
        },
        {
          label: '5. The decision (condition)',
          question: 'The new value is smaller than the old one. Rise or sink?',
          answer: 'Rise. Its children were not smaller than the old value, so they are not smaller than the new one.',
          choices: [
            { text: 'Rise', why: 'Only the pair with the parent can be wrong.', right: true },
            { text: 'Sink', why: 'A smaller value fits even better above its children.' },
            { text: 'First one, then the other', why: 'Only one of them can be needed.' }
          ],
          code: ['procedure rise(nums, i):', '  while i > 0 and nums[(i - 1) / 2] > nums[i]:', '    p = (i - 1) / 2', '    swap nums[p] and nums[i]', '    i = p', 'procedure sink(nums, i):', '  n = length of nums', '  while 2 * i + 1 < n:', '    c = 2 * i + 1', '    if c + 1 < n and nums[c + 1] < nums[c]:', '      c = c + 1', '    if nums[i] <= nums[c]:', '      break', '    swap nums[i] and nums[c]', '    i = c', 'procedure replaceAt(nums, ind, val):', '  old = nums[ind]', '  nums[ind] = val', '  if val < old:', '    rise(nums, ind)', '  else:', '    sink(nums, ind)', '  return nums'],
          added: [15, 16, 17, 18, 19, 20, 21, 22]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The value stands on a leaf and is larger than before. What does `sink` do?',
          answer: 'Nothing. There is no child at `2 * i + 1`.',
          choices: [
            { text: 'It ends at once', why: 'A leaf has nothing below it.', right: true },
            { text: 'It swaps with the parent', why: 'The parent is smaller, so the pair is right.' },
            { text: 'It reads past the end of the list', why: 'The loop condition prevents that.' }
          ],
          code: ['procedure rise(nums, i):', '  while i > 0 and nums[(i - 1) / 2] > nums[i]:', '    p = (i - 1) / 2', '    swap nums[p] and nums[i]', '    i = p', 'procedure sink(nums, i):', '  n = length of nums', '  while 2 * i + 1 < n:', '    c = 2 * i + 1', '    if c + 1 < n and nums[c + 1] < nums[c]:', '      c = c + 1', '    if nums[i] <= nums[c]:', '      break', '    swap nums[i] and nums[c]', '    i = c', 'procedure replaceAt(nums, ind, val):', '  old = nums[ind]', '  nums[ind] = val', '  if val < old:', '    rise(nums, ind)', '  else:', '    sink(nums, ind)', '  return nums'],
          added: [7, 8]
        }
      ],
      generateSteps({ nums, ind, val }) {
        const heap = nums.map((v, id) => ({ id, val: v }));
        const steps = [];
        let asks = 0;
        const push = (hot, o) => steps.push({ items: heap.map((h) => ({ ...h })), active: hot, graph: drawHeap(heap, { active: hot.map((i) => `t${heap[i].id}`) }), ...o });
        const old = nums[ind];
        push([ind], { say: `Replace the ${old} at position ${ind} by ${val}.`, vars: { ind, val }, pseudoLine: [16, 17], cppLine: [28, 29] });
        heap[ind].val = val;
        let i = ind;
        push([i], {
          say: `${val} now stands at position ${ind}.`, vars: { i }, pseudoLine: [18, 19, 20, 21], cppLine: [30, 31, 32, 33],
          ask: ask(`The ${old} was replaced by ${val}. Which way can it have to move?`,
            ['Up', val < old ? 'It is smaller than before, so only the parent can be too large.' : 'It is not smaller than before, so the parent still fits.', val < old],
            ['Down', val < old ? 'Its children were not smaller than the old value, so they still fit.' : 'It is larger than before, so a child may be smaller now.', !(val < old)],
            ['Both ways', 'If it is too small for its parent, it surely fits above its children.'])
        });
        const swap = (a, b) => ([heap[a], heap[b]] = [heap[b], heap[a]]);
        if (val < old) {
          while (i > 0 && heap[(i - 1) >> 1].val > val) {
            const p = (i - 1) >> 1;
            const above = heap[p].val;
            swap(p, i);
            i = p;
            push([i], { say: `The parent ${above} is larger than ${val}. Swap them. ${val} is at position ${i} now.`, vars: { i }, pseudoLine: [1, 2, 3, 4], cppLine: [5, 6, 7, 8] });
          }
          push([i], { say: i === 0 ? `${val} has reached the top.` : `The parent ${heap[(i - 1) >> 1].val} is not larger. ${val} stays here.`, vars: { i }, pseudoLine: [1, 2, 3, 4], cppLine: [5, 6, 7, 8] });
        } else {
          let asked = 0;
          while (2 * i + 1 < heap.length) {
            let c = 2 * i + 1;
            if (c + 1 < heap.length && heap[c + 1].val < heap[c].val) c++;
            const kids = [2 * i + 1, 2 * i + 2].filter((j) => j < heap.length);
            if (asked < 2) {
              asked++;
              push([i, ...kids], {
                say: `Below ${val} ${kids.length === 1 ? `stands ${heap[kids[0]].val}` : `stand ${kids.map((j) => heap[j].val).join(' and ')}`}.`, vars: { i }, pseudoLine: [6, 7, 8, 9, 10, 13, 14], cppLine: [13, 14, 15, 16, 17, 22, 23],
                ask: ask(`${val} has the ${kids.length === 1 ? 'child' : 'children'} ${kids.map((j) => heap[j].val).join(' and ')}. What happens?`,
                  heap[c].val < val ? [`Swap ${val} with ${heap[c].val}`, kids.length > 1 ? 'It is the smaller child, and it is smaller than the value.' : 'The child is smaller.', true] : ['Nothing, it stays', 'It is not larger than any child.', true],
                  ...kids.map((j) => [`Swap ${val} with ${heap[j].val}`, heap[j].val < val ? `Then ${heap[j].val} would stand above the smaller ${heap[c].val}.` : `${heap[j].val} is not smaller than ${val}.`]), ['Nothing, it stays', `${heap[c].val} is smaller than ${val}.`], ['Swap it with the last value', 'Only neighbours in the tree are swapped here.'])
              });
            }
            if (heap[i].val <= heap[c].val) {
              push([i], { say: `${val} is not larger than its ${kids.length === 1 ? 'child' : 'children'}. It stays here.`, vars: { i }, pseudoLine: [11, 12], cppLine: [19, 20] });
              break;
            }
            const below = heap[c].val;
            swap(i, c);
            i = c;
            push([i], { say: `${below} moves up, and ${val} sinks to position ${i}.`, vars: { i }, pseudoLine: [6, 7, 8, 9, 10, 13, 14], cppLine: [13, 14, 15, 16, 17, 22, 23] });
          }
          if (2 * i + 1 >= heap.length) push([i], { say: `${val} has no children here. It stays.`, vars: { i }, pseudoLine: [6, 7, 8, 9, 10, 13, 14], cppLine: [13, 14, 15, 16, 17, 22, 23] });
        }
        push([], { say: `The list is a min-heap again: ${heap.map((h) => h.val).join(', ')}.`, pseudoLine: 22, cppLine: 35, result: heap.map((h) => h.val) });
        return steps;
      }
    }
  ],
  slips: [
    'Swapping with the larger child when sinking.',
    'Looking for a right child without checking that it exists.',
    'Forgetting that a smaller value has to rise. Sinking alone repairs only one half of the cases.'
  ],
  quiz: [
    {
      q: 'In a min-heap, the root is replaced by a very large value. Where does it end up?',
      choices: [
        { text: 'On a leaf', why: 'It is larger than everything below, so it sinks to the bottom.', right: true },
        { text: 'At the last position of the list', why: 'It ends on some leaf, not always the last one.' },
        { text: 'It stays at the top', why: 'The top must hold the smallest value.' }
      ]
    },
    {
      q: 'Position $5$ gets a smaller value. With which position is it compared first?',
      choices: [
        { text: '$2$', why: 'Its parent is at (5 - 1) / 2 = 2.', right: true },
        { text: '$4$', why: 'That is its neighbour in the list.' },
        { text: '$11$', why: 'That would be its left child.' }
      ]
    },
    {
      q: 'The value $8$ has the children $3$ and $5$. After the swap, who are the children of the $3$?',
      choices: [
        { text: '$8$ and $5$', why: 'The 8 has taken the place of the 3.', right: true },
        { text: '$8$ and the old children of the $3$', why: 'Those now hang below the 8.' },
        { text: 'Only $5$', why: 'The 8 is not removed.' }
      ]
    }
  ],
  cost: {
    time: '$O(\\log n)$',
    timeExplain: 'One path between top and bottom, about $\\log_2 n$ levels.',
    space: '$O(1)$',
    spaceExplain: 'Everything happens inside the list.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/heapify-algorithm',
    blog: null
  }
};
