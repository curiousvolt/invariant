// One labelled row under the stage.
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const showCall = (call) => call.join(' ');

// The children of position i are at 2i + 1 and 2i + 2.
const draw = (a, more = {}) => ({ layout: 'tree', directed: false, nodes: a.map((val, i) => ({ id: `t${i}`, val })), edges: a.map((_, i) => i).slice(1).map((i) => ({ from: `t${(i - 1) >> 1}`, to: `t${i}`, side: i % 2 ? 'L' : 'R' })), ...more });

const plan = [
  'procedure insert(x):',
  '  append x to heap',
  '  rise(last position)',
  '',
  'procedure getMax():',
  '  return heap[0]',
  '',
  'procedure extractMax():',
  '  best = heap[0]',
  '  heap[0] = heap[last], remove the last place',
  '  sink(0)',
  '  return best',
  '',
  'procedure change(i, x):',
  '  heap[i] = x',
  '  rise(i), sink(i)          // at most one of them moves',
  '',
  'procedure rise(i):',
  '  while i > 0 and heap[parent of i] < heap[i]: swap them, i = parent of i',
  '',
  'procedure sink(i):',
  '  while a child of i is larger: swap with the larger child, i = its position'
];

export default {
  slug: 'implement-max-heap',
  topic: 'heaps',
  title: 'Implement Max Heap',
  summary: 'Build a heap that always knows its largest value. `insert` adds a value, `getMax` shows the largest one, `extractMax` takes it out, and `change i x` writes $x$ at position $i$ of the list and puts the heap in order again. Only filled positions are changed, and nothing is asked of an empty heap.',
  defaultInput: { calls: [['insert', 4], ['insert', 9], ['insert', 7], ['getMax'], ['change', 2, 12], ['extractMax'], ['getMax']] },
  extraInputs: [{ calls: [['insert', 5], ['getMax'], ['extractMax']] }, { calls: [['insert', 3], ['insert', 8], ['change', 0, 1], ['getMax']] }],
  makeInput() {
    const pool = Array.from({ length: 40 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const calls = [['insert', pool.pop()], ['insert', pool.pop()], ['insert', pool.pop()]];
    let size = 3;
    while (calls.length < 7) {
      const roll = Math.random();
      if (roll < 0.3 && size < 6) {
        calls.push(['insert', pool.pop()]);
        size++;
      } else if (roll < 0.55 && size > 1) {
        calls.push(['extractMax']);
        size--;
      } else if (roll < 0.8) calls.push(['change', Math.floor(Math.random() * size), pool.pop()]);
      else calls.push(['getMax']);
    }
    return { calls };
  },
  expected({ calls }) {
    // The list matters here, because change names a position.
    const a = [];
    const out = [];
    const swap = (x, y) => { [a[x], a[y]] = [a[y], a[x]]; };
    const up = (i) => { const p = (i - 1) >> 1; if (i && a[p] < a[i]) { swap(p, i); up(p); } };
    const down = (i) => {
      const c = [2 * i + 1, 2 * i + 2].filter((k) => k < a.length).sort((x, y) => a[y] - a[x])[0];
      if (c !== undefined && a[c] > a[i]) { swap(c, i); down(c); }
    };
    for (const [name, x, y] of calls) {
      if (name === 'insert') up(a.push(x) - 1);
      else if (name === 'getMax') out.push(Math.max(...a));
      else if (name === 'change') { a[x] = y; up(x); down(x); }
      else {
        out.push(Math.max(...a));
        const last = a.pop();
        if (a.length) { a[0] = last; down(0); }
      }
    }
    return out;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  for (int t = 0; t < 500; ++t) {',
    '    MaxHeap h;',
    '    multiset<int> ref;',
    '    for (int k = 0; k < 200; ++k) {',
    '      if (h.size() != (int)ref.size()) return 1;',
    '      int roll = rand() % 5, x = rand() % 100 - 50;',
    '      if (roll < 2 || ref.empty()) { h.insert(x); ref.insert(x); }',
    '      else if (roll == 2) { if (h.extractMax() != *ref.rbegin()) return 1; ref.erase(prev(ref.end())); }',
    '      else if (roll == 3) { int i = rand() % h.size(); ref.erase(ref.find(h.at(i))); h.change(i, x); ref.insert(x); }',
    '      if (!ref.empty() && h.getMax() != *ref.rbegin()) return 1;',
    '    }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You often need only the largest value, again and again, while new ones keep coming. Sorting each time would be a waste.',
    uses: [
      { title: 'The most urgent task', detail: 'Tasks come in at any time, and the most important one is always taken first. If a task becomes more urgent, `change` moves it up.' },
      { title: 'A mirror of the min-heap', detail: 'Only the direction of the comparison is different.' }
    ]
  },
  story: {
    title: 'The strongest one is the boss',
    text: 'In this company the boss of each team is stronger than the team. A new person starts at the very bottom and climbs as long as the boss above is weaker. When the top boss leaves, the last person in the list takes the chair for a moment, and then goes down, always swapping with the stronger one of the two below. If someone suddenly becomes stronger or weaker, this person climbs or goes down in the same way. All others stay where they are.'
  },
  guessFirst: {
    question: 'A max-heap holds $9, 4, 7$ as a list. You insert $8$. Where does it end up?',
    choices: ['At position $1$', 'At position $0$', 'At position $3$'],
    correctIndex: 0,
    explanation: 'It starts at position $3$ below $4$, and climbs over $4$. The $9$ above is larger.'
  },
  onlyOneNote: 'If you have a min-heap already, you can store each value with a minus sign. Then the smallest one stands for the largest.',
  approaches: [
    {
      id: 'rise-and-sink',
      name: 'Rise and sink',
      wasteful: null,
      idea: 'Keep the tree in a list. A value that is too large for its place rises, one that is too small sinks to the side of the larger child.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <utility>',
        '#include <vector>',
        'using namespace std;',
        '',
        'class MaxHeap {',
        '    vector<int> heap;',
        '',
        '    void rise(int i) {',
        '        while (i > 0 && heap[(i - 1) / 2] < heap[i]) {',
        '            swap(heap[(i - 1) / 2], heap[i]);',
        '            i = (i - 1) / 2;',
        '        }',
        '    }',
        '',
        '    void sink(int i) {',
        '        int n = (int)heap.size();',
        '        while (2 * i + 1 < n) {',
        '            int c = 2 * i + 1;',
        '            if (c + 1 < n && heap[c + 1] > heap[c]) {',
        '                c++;',
        '            }',
        '            if (heap[i] >= heap[c]) {',
        '                return;',
        '            }',
        '            swap(heap[i], heap[c]);',
        '            i = c;',
        '        }',
        '    }',
        '',
        'public:',
        '    void insert(int x) {',
        '        heap.push_back(x);',
        '        rise((int)heap.size() - 1);',
        '    }',
        '',
        '    int getMax() {',
        '        return heap[0];',
        '    }',
        '',
        '    int extractMax() {',
        '        int best = heap[0];',
        '        heap[0] = heap.back();',
        '        heap.pop_back();',
        '        sink(0);',
        '        return best;',
        '    }',
        '',
        '    void change(int i, int x) {',
        '        heap[i] = x;',
        '        rise(i);',
        '        sink(i);',
        '    }',
        '',
        '    int size() {',
        '        return (int)heap.size();',
        '    }',
        '',
        '    int at(int i) {',
        '        return heap[i];',
        '    }',
        '};'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is the rule of a max-heap?',
          answer: 'No value is smaller than its children.',
          choices: [
            { text: 'Each parent is at least as large as its children', why: 'So the largest value is at the top.', right: true },
            { text: 'The list falls from left to right', why: 'Only parents and children are ordered.' },
            { text: 'Each parent is smaller than its children', why: 'That is a min-heap.' }
          ],
          code: ['parent >= children, everywhere; the largest is at the top'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats when a value rises?',
          answer: 'Compare with the parent, swap, go one level up.',
          choices: [
            { text: 'Swap with the parent while it is smaller', why: 'Then the rule holds again on this way.', right: true },
            { text: 'Swap with the brother', why: 'Brothers are not ordered.' },
            { text: 'Sort the list', why: 'Only one way upwards has to change.' }
          ],
          code: ['rise: swap with the parent as long as the parent is smaller', 'sink: swap with the larger child as long as it is larger'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A value sinks. With which child does it swap?',
          answer: 'With the larger one.',
          choices: [
            { text: 'With the larger child', why: 'It becomes the parent of the other one, so it must be the larger.', right: true },
            { text: 'With the left child', why: 'The right one may be larger.' },
            { text: 'With the smaller child', why: 'Then a smaller one would stand above the larger one.' }
          ],
          code: ['insert(x): put x at the end, let it rise', 'extractMax(): put the last value on top, let it sink', plan[17], plan[18], plan[20], plan[21]],
          added: [2, 3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does the object store?',
          answer: 'Only the list `heap`.',
          choices: [
            { text: 'One list', why: 'Positions of parents and children can be computed.', right: true },
            { text: 'Nodes with pointers', why: 'The positions do that job.' },
            { text: 'The largest value in an extra variable', why: 'It is at position $0$.' }
          ],
          code: [...plan.slice(0, 12), ...plan.slice(16)],
          added: [0, 1, 2, 4, 5, 7, 8, 9, 10, 11]
        },
        {
          label: '5. The decision (condition)',
          question: 'After `change`, does the value rise or sink?',
          answer: 'It rises if it is larger than its parent, it sinks if a child is larger. Never both.',
          choices: [
            { text: 'At most one of both', why: 'So you can simply call both.', right: true },
            { text: 'Always rise', why: 'The new value can be smaller than before.' },
            { text: 'Both, one after the other', why: 'If it has risen, everything below its old place is still in order.' }
          ],
          code: plan,
          added: [13, 14, 15]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What if `extractMax` takes the only value?',
          answer: 'Then the list is empty, and sinking has nothing to do.',
          choices: [
            { text: 'The list becomes empty', why: 'The loop in `sink` finds no child.', right: true },
            { text: 'The value stays', why: 'It was copied onto itself, but then the place is removed.' },
            { text: 'It needs its own line', why: 'The same lines work.' }
          ],
          code: plan,
          added: [9, 18, 21]
        }
      ],
      generateSteps({ calls }) {
        const steps = [];
        const a = [];
        const out = [];
        let asks = 0;
        let now = -1;
        const push = (on, o) => steps.push({ items: a.map((val, id) => ({ id, val })), active: on, ...(a.length ? { graph: draw(a, { active: on.map((i) => `t${i}`) }) } : {}), trays: [tray('calls', calls.map(showCall), now < 0 ? [] : [now]), tray('returned', out)], vars: {}, ...o });
        push([], { say: 'The heap is empty.', pseudoLine: 0, cppLine: [4, 5] });
        const rise = (i, first) => {
          let moved = false;
          while (i > 0) {
            const p = (i - 1) >> 1;
            const up = a[p] < a[i];
            const o = { say: `The parent of ${a[i]} is ${a[p]}.`, pseudoLine: 18, cppLine: 8 };
            if (first && asks < 2) {
              asks++;
              o.ask = ask(`What does ${a[i]} do?`, ['It swaps with its parent', up ? `${a[p]} is smaller.` : `${a[p]} is not smaller.`, up], ['It stays', up ? `${a[p]} is smaller and may not stand above.` : `${a[p]} is not smaller.`, !up], ['It swaps with its brother', 'Brothers are not ordered in a heap.']);
            }
            push([p, i], o);
            if (!up) return moved;
            [a[p], a[i]] = [a[i], a[p]];
            moved = true;
            push([p, i], { say: `Swap. ${a[p]} is at position ${p} now.`, pseudoLine: 18, cppLine: [9, 10] });
            i = p;
          }
          return moved;
        };
        const sink = (i) => {
          while (2 * i + 1 < a.length) {
            let c = 2 * i + 1;
            const two = c + 1 < a.length;
            if (two && a[c + 1] > a[c]) c++;
            const down = a[c] > a[i];
            const o = { say: `${two ? `The children of ${a[i]} are ${a[2 * i + 1]} and ${a[2 * i + 2]}` : `The only child of ${a[i]} is ${a[c]}`}.`, pseudoLine: 21, cppLine: [16, 17, 18, ...(c === 2 * i + 2 ? [19] : []), 21] };
            if (asks < 3 && two) {
              asks++;
              o.ask = ask(`What does ${a[i]} do?`, [`It swaps with ${a[c]}`, down ? 'That is the larger child, and it is larger than the parent.' : 'The larger child is not larger than the parent.', down], ['It stays', down ? `${a[c]} is larger and must be above.` : 'Both children are smaller.', !down], [`It swaps with ${a[4 * i + 3 - c]}`, down ? `Then it would stand above the larger ${a[c]}.` : 'It is smaller than the parent.']);
            }
            push([i, c], o);
            if (!down) return;
            [a[i], a[c]] = [a[c], a[i]];
            push([i, c], { say: `Swap. ${a[c]} is at position ${c} now.`, pseudoLine: 21, cppLine: [24, 25] });
            i = c;
          }
        };
        calls.forEach(([name, x, y], k) => {
          now = k;
          if (name === 'insert') {
            a.push(x);
            push([a.length - 1], { say: `insert ${x}: put it at the end, position ${a.length - 1}.`, pseudoLine: [0, 1, 2], cppLine: [30, 31, 32] });
            rise(a.length - 1, true);
          } else if (name === 'getMax') {
            if (asks < 1) {
              asks++;
              push([], { say: 'getMax is called.', pseudoLine: 4, cppLine: 35, ask: ask('Where is the largest value?', ['At position 0', 'Nothing in a max-heap is larger than the top.', true], ['At the last position', 'A leaf is there.'], ['You must search for it', 'The rule of the heap tells you the place.']) });
            }
            out.push(a[0]);
            push([0], { say: `getMax: ${a[0]} is at the top.`, pseudoLine: 5, cppLine: 36 });
          } else if (name === 'change') {
            const old = a[x];
            a[x] = y;
            push([x], { say: `change ${x} ${y}: position ${x} held ${old}, now it holds ${y}.`, pseudoLine: [13, 14, 15], cppLine: [47, 48, 49, 50] });
            if (!rise(x, false)) sink(x);
          } else {
            const best = a[0];
            const last = a.pop();
            if (a.length) {
              a[0] = last;
              push([0], { say: `extractMax: keep ${best}. The last value ${last} goes to the top.`, pseudoLine: [7, 8, 9, 10], cppLine: [39, 40, 41, 42, 43] });
              sink(0);
            } else push([], { say: `extractMax: ${best} was the only value. The heap is empty.`, pseudoLine: [7, 8, 9], cppLine: [39, 40, 41, 42] });
            out.push(best);
            push([], { say: `Return ${best}.`, pseudoLine: 11, cppLine: 44 });
          }
        });
        now = -1;
        push([], { say: 'All calls are done.', pseudoLine: 4, cppLine: 4, result: [...out] });
        return steps;
      }
    }
  ],
  slips: [
    'Swapping with the smaller child while sinking.',
    'Taking the top out and moving everything one place forward. That breaks the whole tree.',
    'Only rising after `change`. A smaller value has to sink.'
  ],
  quiz: [
    {
      q: 'Where can the second largest value stand?',
      choices: [
        { text: 'At position $1$ or $2$', why: 'Only the largest may stand above it.', right: true },
        { text: 'Only at position $1$', why: 'Brothers are not ordered.' },
        { text: 'Anywhere', why: 'Further down it would have two larger values above it.' }
      ]
    },
    {
      q: 'Why does the last value go to the top and not a child of the top?',
      choices: [
        { text: 'The last place must go, so that the tree has no gap', why: 'Then the top value sinks to where it belongs.', right: true },
        { text: 'It is the second largest', why: 'It is often quite small.' },
        { text: 'It saves the sinking', why: 'It nearly always has to sink.' }
      ]
    },
    {
      q: 'How do you find the smallest value of a max-heap?',
      choices: [
        { text: 'Look through all leaves', why: 'It is one of them, and nothing tells you which.', right: true },
        { text: 'It is at the last position', why: 'It can be any leaf.' },
        { text: 'It is at position $0$', why: 'There is the largest.' }
      ]
    }
  ],
  cost: {
    time: '$O(\\log n)$ per change',
    timeExplain: 'A value moves at most along one way up or down. `getMax` takes $O(1)$.',
    space: '$O(n)$',
    spaceExplain: 'The list of values.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/implement-max-heap',
    blog: null
  }
};
