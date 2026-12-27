// A question on a step: [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });
const showCall = ([name, x]) => (x === undefined ? name : `${name} ${x}`);

const plan = [
  'pile = empty stack of pairs (value, smallest)',
  'procedure push(x):',
  '  if pile is empty: smallest = x',
  '  else: smallest = min(x, smallest of the top pair)',
  '  push (x, smallest) onto pile',
  'procedure pop():',
  '  remove the top pair',
  'procedure top():',
  '  return the value of the top pair',
  'procedure getMin():',
  '  return the smallest of the top pair'
];

export default {
  slug: 'implement-min-stack',
  topic: 'stacks-queues',
  title: 'Implement Min Stack',
  summary: 'Build a stack that can also tell its smallest value at any time, each call in a fixed number of steps. `pop`, `top` and `getMin` are only called when the stack is not empty. The result lists what `top` and `getMin` return.',
  defaultInput: { calls: [['push', 6], ['push', 3], ['push', 8], ['getMin'], ['push', 2], ['getMin'], ['pop'], ['pop'], ['getMin'], ['pop'], ['getMin']] },
  extraInputs: [{ calls: [['push', 5], ['getMin']] }, { calls: [['push', 4], ['push', 4], ['pop'], ['getMin'], ['top']] }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const calls = [['push', pool.pop()], ['push', pool.pop()]];
    let size = 2;
    while (calls.length < 9) {
      const roll = Math.random();
      if (size < 5 && roll < 0.35) { calls.push(['push', pool.pop()]); size++; } else if (size > 1 && roll < 0.6) { calls.push(['pop']); size--; } else calls.push([roll < 0.72 ? 'top' : 'getMin']);
    }
    calls.push(['getMin']);
    return { calls };
  },
  expected({ calls }) {
    const [kept, out] = [[], []];
    for (const [name, x] of calls) {
      if (name === 'push') kept.push(x);
      if (name === 'pop') kept.pop();
      if (name === 'top') out.push(kept.at(-1));
      if (name === 'getMin') out.push(Math.min(...kept));
    }
    return out;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <vector>',
    'int main() {',
    '  for (int t = 0; t < 300; ++t) {',
    '    MinStack mine;',
    '    vector<int> ref;',
    '    for (int i = 0; i < 200; ++i) {',
    '      if (ref.empty() || rand() % 2) { int x = rand() % 20 - 10; mine.push(x); ref.push_back(x); }',
    '      else { mine.pop(); ref.pop_back(); }',
    '      if (ref.empty()) continue;',
    '      if (mine.top() != ref.back() || mine.getMin() != *min_element(ref.begin(), ref.end())) return 1;',
    '    }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Keeping the smallest value in one variable works, until you pop it. What was the smallest before?',
    uses: [
      { title: 'Undo with memory', detail: 'If every state carries its own summary, going back is free.' },
      { title: 'Best so far', detail: 'The same trick gives a stack with the largest value, or with the sum.' }
    ]
  },
  story: {
    title: 'A note on each plate',
    text: 'When you put a plate on the pile, write on it the smallest value of the whole pile up to here. The note on the plate below already tells the smallest so far, so one comparison is enough. If the top plate is taken away, the next one is on top, and its note is still right: it speaks only about itself and what lies below. So the answer to "what is the smallest?" is always on the top plate.'
  },
  guessFirst: {
    question: 'The pile holds $5, 2, 7$, with $7$ on top. You pop twice. What is the smallest then?',
    choices: ['$2$', '$5$', '$7$'],
    correctIndex: 1,
    explanation: '$7$ and $2$ are gone, only $5$ is left.'
  },
  onlyOneNote: 'You can save memory by storing only the difference to the smallest, or by a second stack that gets a value only when a new smallest one comes. The idea is the same.',
  approaches: [
    {
      id: 'pairs',
      name: 'Each value with the smallest so far',
      wasteful: null,
      idea: 'Store with each value the smallest value from the bottom up to it. The top pair then knows the smallest of all.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <stack>',
        '#include <utility>',
        'using namespace std;',
        '',
        'class MinStack {',
        '    stack<pair<int, int>> pile;',
        'public:',
        '    void push(int x) {',
        '        int smallest = x;',
        '        if (!pile.empty()) {',
        '            smallest = min(x, pile.top().second);',
        '        }',
        '        pile.push({x, smallest});',
        '    }',
        '    void pop() {',
        '        pile.pop();',
        '    }',
        '    int top() {',
        '        return pile.top().first;',
        '    }',
        '    int getMin() {',
        '        return pile.top().second;',
        '    }',
        '};'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Why is one variable for the smallest value not enough?',
          answer: 'When it is popped, you do not know the next smallest.',
          choices: [
            { text: 'After popping it, the old smallest is unknown', why: 'You would have to search the whole pile.', right: true },
            { text: 'It takes too much memory', why: 'One variable is as little as possible.' },
            { text: 'It would be enough', why: 'Try it with $5, 2$ and a pop.' }
          ],
          code: ['let each value remember the smallest up to it'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Is a loop allowed in any call?',
          answer: 'It is not. Each call must take a fixed number of steps.',
          choices: [
            { text: 'None of them has a loop', why: 'All answers must be ready on top.', right: true },
            { text: '`getMin` may search', why: 'That takes a step for each value.' },
            { text: '`pop` may search', why: 'That would be slow too.' }
          ],
          code: ['push(x): store x with the smallest so far', 'pop(): remove the top', 'top(): read the value on top', 'getMin(): read the smallest on top'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How does `push` find the smallest so far?',
          answer: 'It compares $x$ with the note on the present top.',
          choices: [
            { text: '`min(x, note on top)`', why: 'The note covers everything below already.', right: true },
            { text: 'By looking at all values', why: 'One comparison is enough.' },
            { text: '`min(x, value on top)`', why: 'A smaller value may lie further down.' }
          ],
          code: ['push(x):', '  smallest = min(x, smallest of the top pair)', '  push (x, smallest)', 'pop(): remove the top', 'top(): read the value on top', 'getMin(): read the smallest on top'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does each place of the stack hold?',
          answer: 'Two numbers: the value and the smallest up to it.',
          choices: [
            { text: 'A pair', why: 'The second number belongs to this place for ever.', right: true },
            { text: 'Only the smallest', why: 'Then `top` could not answer.' },
            { text: 'The whole pile below it', why: 'One number sums it up.' }
          ],
          code: [plan[0], plan[1], plan[3], plan[4], ...plan.slice(5)],
          added: [0, 4, 5, 6, 7, 8, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'After a pop, must anything be repaired?',
          answer: 'Nothing. The note below was right all the time.',
          choices: [
            { text: 'Nothing', why: 'Each note speaks only of the places up to its own.', right: true },
            { text: 'The new top needs a new note', why: 'What lies below it has not changed.' },
            { text: 'All notes must be renewed', why: 'They never depended on what lay above.' }
          ],
          code: [plan[0], plan[1], plan[3], plan[4], ...plan.slice(5)],
          added: [4, 5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What is the smallest when the first value comes?',
          answer: 'The value itself.',
          choices: [
            { text: 'The value itself', why: 'There is no note to compare with.', right: true },
            { text: '$0$', why: 'Then positive values would never be the smallest.' },
            { text: 'It is unknown', why: 'With one value it is clear.' }
          ],
          code: plan,
          added: [2]
        }
      ],
      generateSteps({ calls }) {
        const steps = [];
        const pile = [];
        const out = [];
        let asks = 0;
        const push = (k, o) => steps.push({ items: [], trays: [tray('calls', calls.map(showCall), k >= 0 && k < calls.length ? [k] : []), tray('values (top on the right)', pile.map(([x]) => x), pile.length ? [pile.length - 1] : []), tray('smallest up to here', pile.map(([, m]) => m), pile.length ? [pile.length - 1] : []), tray('returned', out)], vars: {}, ...o });
        push(-1, { say: 'The pile is empty.', pseudoLine: 0, cppLine: 6 });
        calls.forEach(([name, x], k) => {
          if (name === 'push') {
            const old = pile.length ? pile.at(-1)[1] : null;
            const m = old === null ? x : Math.min(old, x);
            if (asks < 1 && old !== null) {
              asks++;
              push(k, { say: `push ${x}. The note on top says ${old}.`, pseudoLine: [1, 3], cppLine: [8, 9, 10, 11], ask: ask(`${x} is pushed, and the smallest so far is ${old}. What does the new note say?`, [`${m}`, `min(${x}, ${old}) is ${m}.`, true], [`${Math.max(old, x)}`, 'That is the larger one.'], [`${m + 1 === Math.max(old, x) ? m + 2 : m + 1}`, 'It must be one of the two.'], ['0', 'There is no 0 in the pile.']) });
            }
            pile.push([x, m]);
            push(k, { say: old === null ? `push ${x}: it is the first, so it is the smallest.` : `push ${x}: the smallest up to here is min(${x}, ${old}) = ${m}.`, pseudoLine: old === null ? [2, 4] : [3, 4], cppLine: old === null ? [9, 13] : [10, 11, 13] });
          } else if (name === 'pop') {
            const [v] = pile.pop();
            push(k, { say: `pop: ${v} goes, together with its note.`, pseudoLine: [5, 6], cppLine: [15, 16] });
          } else {
            const [v, m] = pile.at(-1);
            const r = name === 'top' ? v : m;
            if (name === 'getMin' && asks < 3) {
              asks++;
              push(k, { say: 'Next call: getMin.', pseudoLine: 9, cppLine: 21, ask: ask('What is the smallest value now?', [`${m}`, 'The note on top says so.', true], ...(v !== m ? [[`${v}`, 'That is the value on top.']] : []), ...[...new Set(calls.filter((c) => c[1] !== undefined).map((c) => c[1]))].filter((y) => y !== m && y !== v).map((y) => [`${y}`, pile.some(([z]) => z === y) ? `${m} is smaller.` : 'It is not in the pile.']), [`${m + 1}`, 'It must be a value of the pile.'], [`${m + 2}`, 'It must be a value of the pile.']) });
            }
            out.push(r);
            push(k, { say: `${name} returns ${r}. It is read from the top pair.`, pseudoLine: name === 'top' ? [7, 8] : [9, 10], cppLine: name === 'top' ? [18, 19] : [21, 22] });
          }
        });
        if (!asks) push(calls.length, { say: 'All calls are done.', pseudoLine: 0, cppLine: 6, ask: ask('How many comparisons did getMin need?', ['0', 'The answer was ready on top.', true], ['1', 'Comparing happens in push.'], ['As many as there are values', 'Nobody searches.']) });
        push(calls.length, { say: `All calls are done. They returned ${out.join(', ')}.`, pseudoLine: 0, cppLine: 6, result: [...out] });
        return steps;
      }
    }
  ],
  slips: [
    'Keeping only one variable for the smallest value. After a pop it can be wrong.',
    'With a second stack: pushing only strictly smaller values. If the smallest comes twice, one pop removes it too early.',
    'Comparing with the value on top instead of the note on top.'
  ],
  quiz: [
    {
      q: 'You push $4, 6, 3, 5$. What are the notes, from the bottom up?',
      choices: [
        { text: '$4, 4, 3, 3$', why: 'Each is the smallest up to its place.', right: true },
        { text: '$3, 3, 3, 3$', why: 'A note knows nothing of what comes later.' },
        { text: '$4, 6, 3, 5$', why: 'These are the values.' }
      ]
    },
    {
      q: 'Can a note be smaller than the note below it?',
      choices: [
        { text: 'It can, when a new smallest value comes', why: 'From the bottom up, notes stay equal or get smaller.', right: true },
        { text: 'It cannot', why: 'Push something smaller and look.' },
        { text: 'Always', why: 'Larger values leave the note as it is.' }
      ]
    },
    {
      q: 'What would you store for a stack that knows its sum?',
      choices: [
        { text: 'With each value the sum up to it', why: 'Then popping is free again.', right: true },
        { text: 'With each value the smallest', why: 'That does not give the sum.' },
        { text: 'It is not possible', why: 'It is the same trick.' }
      ]
    }
  ],
  cost: {
    time: '$O(1)$',
    timeExplain: 'Each call touches only the top.',
    space: '$O(n)$',
    spaceExplain: 'Two numbers for each value.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/implement-min-stack',
    blog: null
  }
};
