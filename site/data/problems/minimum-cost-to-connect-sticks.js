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
  slug: 'minimum-cost-to-connect-sticks',
  topic: 'heaps',
  title: 'Minimum Cost to Connect Sticks',
  summary: 'Joining two sticks costs as much as their lengths together. Join all sticks into one, two at a time, as cheaply as possible.',
  defaultInput: { sticks: [2, 4, 3, 7] },
  extraInputs: [{ sticks: [5] }, { sticks: [1, 8, 3, 5] }, { sticks: [2, 2, 2, 2] }],
  makeInput() {
    return { sticks: Array.from({ length: 4 + Math.floor(Math.random() * 3) }, () => 1 + Math.floor(Math.random() * 12)) };
  },
  expected({ sticks }) {
    const seen = new Map();
    const go = (a) => {
      if (a.length < 2) return 0;
      const key = a.join();
      if (!seen.has(key)) {
        let best = Infinity;
        for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) {
          const s = a[i] + a[j];
          best = Math.min(best, s + go([...a.filter((_, k) => k !== i && k !== j), s].sort((x, y) => x - y)));
        }
        seen.set(key, best);
      }
      return seen.get(key);
    };
    return go([...sticks].sort((x, y) => x - y));
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <algorithm>',
    '#include <climits>',
    'int main() {',
    '  auto ref = [](auto& self, vector<int> a) -> int {',
    '    if (a.size() < 2) return 0;',
    '    int best = INT_MAX;',
    '    for (int i = 0; i < (int)a.size(); ++i) for (int j = i + 1; j < (int)a.size(); ++j) {',
    '      vector<int> b;',
    '      for (int k = 0; k < (int)a.size(); ++k) if (k != i && k != j) b.push_back(a[k]);',
    '      b.push_back(a[i] + a[j]);',
    '      best = min(best, a[i] + a[j] + self(self, b));',
    '    }',
    '    return best;',
    '  };',
    '  if (cheapestJoin({2, 4, 3}) != 14 || cheapestJoin({1, 8, 3, 5}) != 30 || cheapestJoin({5}) != 0) return 1;',
    '  for (int t = 0; t < 120; ++t) {',
    '    vector<int> a(1 + rand() % 6);',
    '    for (int& x : a) x = 1 + rand() % 20;',
    '    if (cheapestJoin(a) != ref(ref, a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A stick that is joined early is paid for again in every later joint. So the long ones should wait.',
    uses: [
      { title: 'Joining files', detail: 'Merging two sorted files costs about their total length. To join many files, always merge the two shortest first.' },
      { title: 'Short codes for frequent letters', detail: 'Compression gives frequent letters short codes by joining the two rarest again and again. The plan is the same.' }
    ]
  },
  story: {
    title: 'How often is each stick paid for?',
    text: 'Think of the joining as a tree with the sticks as leaves. A stick is paid for once for each joint above it, so its cost is its length times its depth in the tree. To keep the total small, short sticks belong deep down and long ones near the top. Joining the two shortest first builds just such a tree.'
  },
  guessFirst: {
    question: 'The sticks are $1, 2$ and $10$. What does the cheapest way cost?',
    choices: ['$13$', '$16$', '$25$'],
    correctIndex: 1,
    explanation: 'First $1 + 2 = 3$, then $3 + 10 = 13$. Together $16$. The $13$ alone forgets the first joint.'
  },
  onlyOneNote: 'Trying all orders is far too slow. The rule "the two shortest first" is one idea, and only the tool for finding them could be varied.',
  approaches: [
    {
      id: 'two-shortest',
      name: 'Always the two shortest',
      wasteful: null,
      idea: 'Put all lengths into a min-heap. Take the two smallest out, pay their sum, and put the new stick back. Stop when one stick is left.',
      hasCallStack: false,
      pseudo: [
        'procedure cheapestJoin(sticks):',
        '  heap = min-heap of all sticks',
        '  cost = 0',
        '  while size of heap > 1:',
        '    pop the smallest a from heap',
        '    pop the smallest b from heap',
        '    cost = cost + a + b',
        '    push a + b onto heap',
        '  return cost'
      ],
      cpp: [
        '#include <vector>',
        '#include <queue>',
        '#include <functional>',
        'using namespace std;',
        '',
        'int cheapestJoin(const vector<int>& sticks) {',
        '    priority_queue<int, vector<int>, greater<int>> heap(sticks.begin(), sticks.end());',
        '    int cost = 0;',
        '    while (heap.size() > 1) {',
        '        int a = heap.top();',
        '        heap.pop();',
        '        int b = heap.top();',
        '        heap.pop();',
        '        cost += a + b;',
        '        heap.push(a + b);',
        '    }',
        '    return cost;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'A stick is joined first. How often is its length paid for in the end?',
          answer: 'Once now, and again in every later joint that contains it.',
          choices: [
            { text: 'Once for each joint it goes through', why: 'The first sticks are carried through all later joints of their piece.', right: true },
            { text: 'Exactly once', why: 'The new, longer stick contains it and is paid for again.' },
            { text: 'Twice', why: 'That depends on how many joints follow.' }
          ],
          code: ['join the two shortest sticks again and again'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats, and how often?',
          answer: 'One joint. With $n$ sticks there are $n - 1$ of them, in any order.',
          choices: [
            { text: 'One joint, $n - 1$ times', why: 'Each joint makes one stick out of two.', right: true },
            { text: 'One joint, $n$ times', why: 'After $n - 1$ only one stick is left.' },
            { text: 'One joint per pair', why: 'Most pairs are never joined directly.' }
          ],
          code: ['while more than one stick is left:', '  take the two shortest', '  join them'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You have joined $2$ and $3$. What happens to the $5$?',
          answer: 'It is a stick like any other and goes back to the rest.',
          choices: [
            { text: 'It joins the others', why: 'It may well be one of the two shortest again.', right: true },
            { text: 'It is put aside until the end', why: 'It might be shorter than the sticks that are left.' },
            { text: 'It is joined with the next one at once', why: 'Only if it is one of the two shortest.' }
          ],
          code: ['while more than one stick is left:', '  take the two shortest, a and b', '  pay a + b', '  put a stick of length a + b back'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which tool finds the two shortest quickly, although new sticks keep coming in?',
          answer: 'A min-heap.',
          choices: [
            { text: 'A heap with the smallest on top', why: 'Taking out and putting in are both quick.', right: true },
            { text: 'A list sorted once at the start', why: 'The new stick would have to be put in at the right place each time.' },
            { text: 'A stack', why: 'It gives you the newest, not the shortest.' }
          ],
          code: ['procedure cheapestJoin(sticks):', '  heap = min-heap of all sticks', '  cost = 0', 'while more than one stick is left:', '    pop the smallest a from heap', '    pop the smallest b from heap', '    cost = cost + a + b', '    push a + b onto heap'],
          added: [0, 1, 2, 4, 5, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'When is the work done?',
          answer: 'When only one stick is left.',
          choices: [
            { text: 'When one stick is left', why: 'There is nothing to join it with.', right: true },
            { text: 'When the heap is empty', why: 'One stick always stays.' },
            { text: 'When the cost no longer grows', why: 'Every joint costs something.' }
          ],
          code: ['procedure cheapestJoin(sticks):', '  heap = min-heap of all sticks', '  cost = 0', '  while size of heap > 1:', '    pop the smallest a from heap', '    pop the smallest b from heap', '    cost = cost + a + b', '    push a + b onto heap', '  return cost'],
          added: [3, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'There is only one stick from the start. What does it cost?',
          answer: '$0$. Nothing has to be joined.',
          choices: [
            { text: '$0$', why: 'The loop does not run.', right: true },
            { text: 'Its length', why: 'Only joints cost something.' },
            { text: 'That is an error', why: 'The loop condition handles it.' }
          ],
          code: ['procedure cheapestJoin(sticks):', '  heap = min-heap of all sticks', '  cost = 0', '  while size of heap > 1:', '    pop the smallest a from heap', '    pop the smallest b from heap', '    cost = cost + a + b', '    push a + b onto heap', '  return cost'],
          added: [3, 8]
        }
      ],
      generateSteps({ sticks }) {
        let heap = [];
        const steps = [];
        const paid = [];
        let ids = 0;
        let cost = 0;
        let asks = 0;
        const swap = (a, b) => ([heap[a], heap[b]] = [heap[b], heap[a]]);
        const add = (v) => {
          heap.push({ id: ids++, val: v });
          for (let i = heap.length - 1; i > 0 && heap[(i - 1) >> 1].val > heap[i].val; i = (i - 1) >> 1) swap(i, (i - 1) >> 1);
        };
        const pop = () => {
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
        const push = (o) => steps.push({ items: heap.map((h) => ({ ...h })), ...(heap.length ? { graph: drawHeap(heap, { active: [`t${heap[0].id}`] }) } : {}), trays: [tray('paid', paid)], vars: { sticks: heap.length, cost }, ...o });
        sticks.forEach(add);
        push({ say: `Put all ${sticks.length} ${sticks.length === 1 ? 'stick' : 'sticks'} into a heap. The shortest is on top.`, pseudoLine: [1, 2], cppLine: [6, 7] });
        while (heap.length > 1) {
          if (asks < 3 && heap.length > 2) {
            asks++;
            const s = heap.map((h) => h.val).sort((a, b) => a - b);
            push({
              say: 'Now comes the next joint.', pseudoLine: 3, cppLine: 8,
              ask: ask(`The sticks are ${s.join(', ')}. Which two do you join?`, [`${s[0]} and ${s[1]}`, 'They are the two shortest.', true], [`${s[s.length - 2]} and ${s[s.length - 1]}`, 'Long sticks would then be paid for again and again.'], [`${s[0]} and ${s[s.length - 1]}`, 'The long one would be carried through all later joints.'], [`${s[0]} and ${s[0] + s[1]}`, 'Join the two shortest that are there.'], ['Any two', 'The order changes the total cost.'], ['None', 'More than one stick is left.'])
            });
          }
          const a = pop();
          const b = pop();
          push({ say: `Take the two shortest: ${a} and ${b}.`, pseudoLine: [4, 5], cppLine: [9, 10, 11, 12] });
          cost += a + b;
          paid.push(a + b);
          add(a + b);
          push({ say: `Joining costs ${a + b}. Put the new stick of length ${a + b} back. The cost is now ${cost}.`, pseudoLine: [6, 7], cppLine: [13, 14] });
        }
        if (!asks) push({ say: 'Only one stick is there now.', pseudoLine: 3, cppLine: 8, ask: ask('Only one stick is there now. What has to be done with it?', ['Nothing', 'There is no partner to join it with.', true], ['Pay its length once more', 'Only joints cost something.'], ['Cut it in two', 'The task is to join, not to cut.']) });
        push({ say: `One stick is left. Joining everything cost ${cost}.`, pseudoLine: 8, cppLine: 16, result: cost });
        return steps;
      }
    }
  ],
  slips: [
    'Sorting once and joining from left to right. A new stick may be longer than the next two.',
    'Forgetting to put the joined stick back.',
    'Adding only the last joint. Every joint has to be paid.'
  ],
  quiz: [
    {
      q: 'The sticks are $3, 3, 3, 3$. What is the smallest cost?',
      choices: [
        { text: '$24$', why: '6, then 6, then 12.', right: true },
        { text: '$27$', why: 'That is 6, 9 and 12, joining one after the other.' },
        { text: '$12$', why: 'That is only the last joint.' }
      ]
    },
    {
      q: 'Which stick is usually paid for least often?',
      choices: [
        { text: 'The longest one', why: 'It waits longest and goes through few joints.', right: true },
        { text: 'The shortest one', why: 'It is joined first and carried along.' },
        { text: 'All equally often', why: 'In the example 2, 3, 4, 7 the 7 is paid for once, the 2 three times.' }
      ]
    },
    {
      q: '$n$ sticks are joined into one. How many joints are needed?',
      choices: [
        { text: '$n - 1$', why: 'Each joint makes one stick fewer.', right: true },
        { text: '$n$', why: 'The last stick has no partner.' },
        { text: '$n / 2$', why: 'The new sticks have to be joined as well.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log n)$',
    timeExplain: 'Each of the $n - 1$ joints takes two sticks out of the heap and puts one in.',
    space: '$O(n)$',
    spaceExplain: 'The heap holds all sticks.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/minimum-cost-to-connect-sticks',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/heaps-and-priority-queues/minimum-cost-to-connect-sticks'
  }
};
