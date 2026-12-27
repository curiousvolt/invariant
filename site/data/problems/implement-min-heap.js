// One labelled row under the stage.
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

// The calls of one example run: push only while there is room, pop and look only while something is inside.
const makeCalls = (names, n, room) => {
  const [put, take, look] = names;
  const calls = [];
  let size = 0;
  while (calls.length < n) {
    const roll = Math.random();
    if (size < room && (size === 0 || roll < 0.5)) {
      calls.push([put, 1 + Math.floor(Math.random() * 9)]);
      size++;
    } else if (size > 0 && roll < 0.8) {
      calls.push([take]);
      size--;
    } else if (size > 0) calls.push([look]);
  }
  return calls;
};
const showCall = ([name, x]) => (x === undefined ? name : `${name} ${x}`);

// The children of position i are at 2i + 1 and 2i + 2.
const drawHeap = (heap, extra) => ({
  layout: 'tree',
  directed: false,
  nodes: heap.map((h) => ({ id: `t${h.id}`, val: h.val })),
  edges: heap.slice(1).map((h, k) => ({ from: `t${heap[k >> 1].id}`, to: `t${h.id}`, side: k % 2 ? 'R' : 'L' })),
  ...extra
});

export default {
  slug: 'implement-min-heap',
  topic: 'heaps',
  title: 'Implement Min Heap',
  summary: 'Build a heap that always knows its smallest value: `insert` adds a value, `getMin` shows the smallest one, and `extractMin` takes it out.',
  defaultInput: { calls: [['insert', 5], ['insert', 3], ['insert', 8], ['insert', 1], ['getMin'], ['extractMin'], ['extractMin'], ['getMin']] },
  extraInputs: [{ calls: [['insert', 5], ['extractMin']] }, { calls: [['insert', 2], ['insert', 2], ['extractMin'], ['extractMin']] }],
  makeInput() {
    return { calls: makeCalls(['insert', 'extractMin', 'getMin'], 7 + Math.floor(Math.random() * 2), 6) };
  },
  expected({ calls }) {
    let kept = [];
    const out = [];
    for (const [name, x] of calls) {
      if (name === 'insert') kept = [...kept, x].sort((a, b) => a - b);
      else {
        out.push(kept[0]);
        if (name === 'extractMin') kept.shift();
      }
    }
    return out;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <queue>',
    '#include <functional>',
    'int main() {',
    '  for (int t = 0; t < 200; ++t) {',
    '    MinHeap mine;',
    '    priority_queue<int, vector<int>, greater<int>> ref;',
    '    for (int i = 0; i < 150; ++i) {',
    '      if (mine.size() != (int)ref.size()) return 1;',
    '      int roll = rand() % 5;',
    '      if (roll < 3) { int x = rand() % 50; mine.insert(x); ref.push(x); }',
    '      else if (!ref.empty() && roll == 3) { if (mine.extractMin() != ref.top()) return 1; ref.pop(); }',
    '      else if (!ref.empty() && mine.getMin() != ref.top()) return 1;',
    '    }',
    '    while (!ref.empty()) { if (mine.extractMin() != ref.top()) return 1; ref.pop(); }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A heap is lazy in a clever way. It does not sort anything. It only makes sure that the smallest value is always on top.',
    uses: [
      { title: 'A waiting room', detail: 'Patients come in any order, and the most urgent one is always called next.' },
      { title: 'What happens next?', detail: 'A game keeps coming events in a heap. The earliest one lies on top.' }
    ]
  },
  story: {
    title: 'The hole at the top',
    text: 'When the smallest value leaves, there is a hole at the top. It would be tempting to pull up the smaller child, then its smaller child, and so on. But then the last row would get a gap somewhere. So the last value of the list jumps to the top instead. It is almost certainly too large there, and it sinks to where it belongs. The gap is where it does no harm: at the very end.'
  },
  guessFirst: {
    question: 'You insert $4, 2, 9, 1, 7$ into a min-heap. Is the list inside sorted afterwards?',
    choices: ['Yes, that is how the smallest one comes first', 'Not necessarily, only the first place is certain', 'No, it stays in the order of insertion'],
    correctIndex: 1,
    explanation: 'The rule only compares parents with their children. After these five the list is $1, 2, 9, 4, 7$, for example.'
  },
  onlyOneNote: 'A sorted list or an unsorted one would work too, but one of the calls would then take up to $n$ steps. The heap is the balance between the two.',
  approaches: [
    {
      id: 'array-heap',
      name: 'A tree inside an array',
      wasteful: null,
      idea: 'Insert at the end and let the value rise. To take out the smallest, move the last value to the top and let it sink.',
      hasCallStack: false,
      pseudo: [
        'heap = empty list',
        'procedure insert(x):',
        '  append x to heap',
        '  i = length of heap - 1',
        '  while i > 0 and heap[(i - 1) / 2] > heap[i]:',
        '    p = (i - 1) / 2',
        '    swap heap[p] and heap[i]',
        '    i = p',
        'procedure getMin():',
        '  return heap[0]',
        'procedure extractMin():',
        '  smallest = heap[0]',
        '  heap[0] = heap[length of heap - 1]',
        '  heap.pop_back()',
        '  i = 0',
        '  while 2 * i + 1 < length of heap:',
        '    c = 2 * i + 1',
        '    if c + 1 < length of heap and heap[c + 1] < heap[c]:',
        '      c = c + 1',
        '    if heap[i] <= heap[c]:',
        '      break',
        '    swap heap[i] and heap[c]',
        '    i = c',
        '  return smallest'
      ],
      cpp: [
        '#include <vector>',
        '#include <utility>',
        'using namespace std;',
        '',
        'class MinHeap {',
        '    vector<int> heap;',
        'public:',
        '    void insert(int x) {',
        '        heap.push_back(x);',
        '        int i = (int)heap.size() - 1;',
        '        while (i > 0 && heap[(i - 1) / 2] > heap[i]) {',
        '            int p = (i - 1) / 2;',
        '            swap(heap[p], heap[i]);',
        '            i = p;',
        '        }',
        '    }',
        '    int getMin() {',
        '        return heap[0];',
        '    }',
        '    int extractMin() {',
        '        int smallest = heap[0];',
        '        heap[0] = heap.back();',
        '        heap.pop_back();',
        '        int i = 0;',
        '        int n = heap.size();',
        '        while (2 * i + 1 < n) {',
        '            int c = 2 * i + 1;',
        '            if (c + 1 < n && heap[c + 1] < heap[c]) {',
        '                c++;',
        '            }',
        '            if (heap[i] <= heap[c]) {',
        '                break;',
        '            }',
        '            swap(heap[i], heap[c]);',
        '            i = c;',
        '        }',
        '        return smallest;',
        '    }',
        '    int size() {',
        '        return heap.size();',
        '    }',
        '};'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Every parent is not larger than its children. Where is the smallest value?',
          answer: 'At the top. On every way up the values never grow.',
          choices: [
            { text: 'At the top', why: 'Whoever starts at any value and goes up only meets values that are not larger.', right: true },
            { text: 'On the last row', why: 'There the large values tend to be.' },
            { text: 'It has to be searched', why: 'Then the heap would be of no use.' }
          ],
          code: ['keep a tree in which no parent is larger than its children'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which two movements keep the rule alive?',
          answer: 'A new value rises from the end, and a value at the top sinks.',
          choices: [
            { text: 'Rising and sinking along one path', why: 'Both compare only parents and children.', right: true },
            { text: 'Sorting after every call', why: 'That would be far too much work.' },
            { text: 'Moving all values by one place', why: 'A heap never does that.' }
          ],
          code: ['insert(x): put x at the end, let it rise', 'getMin(): look at the top', 'extractMin(): move the last value to the top, let it sink'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You insert a value. Where does it go first?',
          answer: 'To the end of the list, the next free place in the last row. Then it rises while its parent is larger.',
          choices: [
            { text: 'To the end, then it rises', why: 'So the tree never has a gap.', right: true },
            { text: 'To the top, then it sinks', why: 'The top is taken.' },
            { text: 'Between two values that fit', why: 'The list is not sorted, so there is no such place.' }
          ],
          code: ['insert(x): put x at the end', '  while the parent is larger: swap them', 'getMin(): look at the top', 'extractMin(): move the last value to the top, let it sink'],
          added: [0, 1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What has to be stored?',
          answer: 'Only the list. Parents and children follow from the positions.',
          choices: [
            { text: 'One list', why: 'The parent of $i$ is at `(i - 1) / 2`, the children at `2i + 1` and `2i + 2`.', right: true },
            { text: 'The list and an arrow for each child', why: 'The positions already say who belongs to whom.' },
            { text: 'The smallest value separately', why: 'It is always at position $0$.' }
          ],
          code: ['heap = empty list', 'procedure insert(x):', '  append x to heap', '  i = length of heap - 1', '  while i > 0 and heap[(i - 1) / 2] > heap[i]:', '    p = (i - 1) / 2', '    swap heap[p] and heap[i]', '    i = p', 'procedure getMin():', '  return heap[0]', 'extractMin(): move the last value to the top, let it sink'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'The top value leaves. Why does the last value take its place?',
          answer: 'Removing the last place leaves no gap in the tree. The value then sinks to where it fits.',
          choices: [
            { text: 'So the tree keeps its shape', why: 'Any other choice would leave a hole in the middle of the list.', right: true },
            { text: 'The last value is the second smallest', why: 'It is often one of the largest.' },
            { text: 'It is the only one that may be moved', why: 'Others move too, by being swapped.' }
          ],
          code: ['heap = empty list', 'procedure insert(x):', '  append x to heap', '  i = length of heap - 1', '  while i > 0 and heap[(i - 1) / 2] > heap[i]:', '    p = (i - 1) / 2', '    swap heap[p] and heap[i]', '    i = p', 'procedure getMin():', '  return heap[0]', 'procedure extractMin():', '  smallest = heap[0]', '  heap[0] = heap[length of heap - 1]', '  heap.pop_back()', '  i = 0', '  while 2 * i + 1 < length of heap:', '    c = 2 * i + 1', '    if c + 1 < length of heap and heap[c + 1] < heap[c]:', '      c = c + 1', '    if heap[i] <= heap[c]:', '      break', '    swap heap[i] and heap[c]', '    i = c', '  return smallest'],
          added: [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The heap has one single value, and it is taken out. What happens?',
          answer: 'The value is copied onto itself and the list becomes empty. The loop does not run.',
          choices: [
            { text: 'The list is empty and nothing sinks', why: '`2 * 0 + 1` is not smaller than the length $0$.', right: true },
            { text: 'It stays in the list', why: 'The last place is removed in every case.' },
            { text: 'The program reads a child', why: 'The loop condition prevents that.' }
          ],
          code: ['heap = empty list', 'procedure insert(x):', '  append x to heap', '  i = length of heap - 1', '  while i > 0 and heap[(i - 1) / 2] > heap[i]:', '    p = (i - 1) / 2', '    swap heap[p] and heap[i]', '    i = p', 'procedure getMin():', '  return heap[0]', 'procedure extractMin():', '  smallest = heap[0]', '  heap[0] = heap[length of heap - 1]', '  heap.pop_back()', '  i = 0', '  while 2 * i + 1 < length of heap:', '    c = 2 * i + 1', '    if c + 1 < length of heap and heap[c + 1] < heap[c]:', '      c = c + 1', '    if heap[i] <= heap[c]:', '      break', '    swap heap[i] and heap[c]', '    i = c', '  return smallest'],
          added: [11, 12, 13, 15]
        }
      ],
      generateSteps({ calls }) {
        const heap = [];
        const steps = [];
        const out = [];
        let ids = 0;
        let asks = 0;
        const push = (k, hot, o) => steps.push({ items: heap.map((h) => ({ ...h })), active: hot, ...(heap.length ? { graph: drawHeap(heap, { active: hot.map((i) => `t${heap[i].id}`) }) } : {}), trays: [tray('calls', calls.map(showCall), k >= 0 ? [k] : []), tray('returned', out)], vars: { size: heap.length }, ...o });
        push(-1, [], { say: 'The heap is empty.', pseudoLine: 0, cppLine: 5 });
        const swap = (a, b) => ([heap[a], heap[b]] = [heap[b], heap[a]]);
        calls.forEach(([name, x], k) => {
          if (name === 'insert') {
            heap.push({ id: ids++, val: x });
            let i = heap.length - 1;
            push(k, [i], { say: `insert ${x}: put it at the end, position ${i}.`, pseudoLine: [2, 3], cppLine: [8, 9] });
            while (i > 0 && heap[(i - 1) >> 1].val > x) {
              const p = (i - 1) >> 1;
              const above = heap[p].val;
              swap(p, i);
              i = p;
              push(k, [i], { say: `The parent ${above} is larger. ${x} rises to position ${i}.`, pseudoLine: [4, 5, 6, 7], cppLine: [10, 11, 12, 13] });
            }
            return;
          }
          if (name === 'getMin') {
            out.push(heap[0].val);
            push(k, [0], { say: `getMin: the smallest value is on top, ${heap[0].val}.`, pseudoLine: 9, cppLine: 17 });
            return;
          }
          const small = heap[0].val;
          const last = heap[heap.length - 1].val;
          if (asks < 2 && heap.length > 2) {
            asks++;
            push(k, [0], {
              say: `extractMin: ${small} leaves the top.`, pseudoLine: [11, 12, 13, 14], cppLine: [20, 21, 22, 23, 24],
              ask: ask(`The heap is ${heap.map((h) => h.val).join(', ')}. The ${small} on top leaves. Which value moves to the top first?`, [`${last}`, 'The last value of the list, so that no gap is left.', true], [`${heap[1].val}`, 'It will rise if it is smaller, but only by a swap.'], [`${heap[2].val}`, 'It will rise if it is smaller, but only by a swap.'], [`${small}`, 'It has left the heap.'], ['None, the top stays empty', 'A gap at the top would break the tree.'], ['A new 0', 'The heap holds only values that were inserted.'])
            });
          }
          out.push(small);
          heap[0] = heap[heap.length - 1];
          heap.pop();
          push(k, heap.length ? [0] : [], { say: heap.length ? `${small} is returned. The last value, ${last}, moves to the top.` : `${small} is returned. The heap is empty now.`, pseudoLine: [11, 12, 13, 14], cppLine: [20, 21, 22, 23, 24] });
          let i = 0;
          while (2 * i + 1 < heap.length) {
            let c = 2 * i + 1;
            if (c + 1 < heap.length && heap[c + 1].val < heap[c].val) c++;
            if (heap[i].val <= heap[c].val) {
              push(k, [i], { say: `${heap[i].val} is not larger than its children. It stays.`, pseudoLine: [19, 20, 23], cppLine: [30, 31, 36] });
              break;
            }
            const down = heap[i].val;
            const up = heap[c].val;
            swap(i, c);
            i = c;
            push(k, [i], { say: `${up} is the smaller child and rises. ${down} sinks to position ${i}.`, pseudoLine: [15, 16, 17, 18, 21, 22], cppLine: [25, 26, 27, 28, 33, 34] });
          }
        });
        if (!asks) push(calls.length, [], { say: 'All calls are done.', pseudoLine: 9, cppLine: 17, ask: ask('Where does a heap keep its smallest value?', ['At position 0', 'Parents are never larger than their children, so the top is the smallest.', true], ['At the last position', 'There new values are added.'], ['Anywhere', 'The rule leaves only the top.']) });
        push(calls.length, [], { say: `The calls returned ${out.join(', ')}.`, pseudoLine: [19, 20, 23], cppLine: [30, 31, 36], result: out });
        return steps;
      }
    }
  ],
  slips: [
    'Pulling up children to fill the hole at the top. That leaves a gap in the last row.',
    'Comparing only with the left child when sinking.',
    'Thinking that the list inside a heap is sorted.'
  ],
  quiz: [
    {
      q: 'A min-heap holds $1, 4, 2, 9, 5$. You insert $3$. Where does it end up?',
      choices: [
        { text: 'At position $5$', why: 'Its parent at position 2 holds 2, which is not larger.', right: true },
        { text: 'At position $2$', why: 'The 2 there is smaller than 3, so 3 does not rise.' },
        { text: 'At position $0$', why: 'The 1 is smaller.' }
      ]
    },
    {
      q: 'Where can the second smallest value of a min-heap be?',
      choices: [
        { text: 'At position $1$ or $2$', why: 'Only the smallest value can stand above it.', right: true },
        { text: 'Only at position $1$', why: 'The right child of the top may be the smaller one.' },
        { text: 'Anywhere', why: 'Deeper down it would have two smaller values above it.' }
      ]
    },
    {
      q: 'How many values does `getMin` look at?',
      choices: [
        { text: 'One', why: 'The smallest value is always at position 0.', right: true },
        { text: 'All of them', why: 'That would be so in an unsorted list.' },
        { text: 'One for each level', why: 'That is what inserting and taking out may need.' }
      ]
    }
  ],
  cost: {
    time: '$O(\\log n)$',
    timeExplain: 'Inserting and taking out move along one path. Looking at the smallest takes one step.',
    space: '$O(n)$',
    spaceExplain: 'One place for each value.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/implement-min-heap',
    blog: null
  }
};
