// A question on a step: [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });
const showCall = ([name, x]) => (x === undefined ? name : `${name} ${x}`);

const plan = [
  'data = array of size places',
  'first = 0, count = 0',
  'procedure push(x):',
  '  if count == places: return',
  '  data[(first + count) mod places] = x',
  '  count = count + 1',
  'procedure pop():',
  '  if count == 0: return -1',
  '  x = data[first]',
  '  first = (first + 1) mod places',
  '  count = count - 1',
  '  return x',
  'procedure peek():',
  '  if count == 0: return -1',
  '  return data[first]',
  'procedure isEmpty():',
  '  return count == 0'
];

export default {
  slug: 'implement-queue-using-arrays',
  topic: 'stacks-queues',
  title: 'Implement Queue using Arrays',
  summary: 'Build a queue on top of a plain array with a fixed number of places. `push` adds a value at the back, `pop` takes the one at the front, and `peek` only looks at it. In this lesson the array has $4$ places.',
  defaultInput: { calls: [['push', 4], ['push', 7], ['push', 2], ['pop'], ['push', 9], ['pop'], ['push', 5], ['peek']] },
  extraInputs: [{ calls: [['push', 5], ['pop']] }, { calls: [['push', 1], ['push', 2], ['pop'], ['pop'], ['push', 6], ['peek']] }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const calls = [['push', pool.pop()], ['push', pool.pop()]];
    let size = 2;
    while (calls.length < 9) {
      const roll = Math.random();
      if (size === 0 || (size < 4 && roll < 0.5)) { calls.push(['push', pool.pop()]); size++; } else if (roll < 0.85) { calls.push(['pop']); size--; } else calls.push(['peek']);
    }
    return { calls };
  },
  expected({ calls }) {
    const [q, out] = [[], []];
    for (const [name, x] of calls) {
      if (name === 'push') q.push(x);
      else out.push(name === 'pop' ? q.shift() : q[0]);
    }
    return out;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <queue>',
    'int main() {',
    '  for (int t = 0; t < 300; ++t) {',
    '    int places = 1 + rand() % 6;',
    '    ArrayQueue mine(places);',
    '    queue<int> ref;',
    '    for (int i = 0; i < 200; ++i) {',
    '      if (mine.isEmpty() != ref.empty()) return 1;',
    '      int roll = rand() % 5;',
    '      if (roll < 2) { int x = rand() % 1000; mine.push(x); if ((int)ref.size() < places) ref.push(x); }',
    '      else if (roll == 2) { int want = ref.empty() ? -1 : ref.front(); if (!ref.empty()) ref.pop(); if (mine.pop() != want) return 1; }',
    '      else if (mine.peek() != (ref.empty() ? -1 : ref.front())) return 1;',
    '    }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A queue walks through the array and soon stands at its end, while the front lies empty. Bend the array into a ring.',
    uses: [
      { title: 'Buffers', detail: 'Sound and video arrive in a ring of fixed size: one part writes, the other reads behind it.' },
      { title: 'The `mod` trick', detail: 'Going round in a circle with one line, as with the hours on a clock.' }
    ]
  },
  story: {
    title: 'Chairs in a circle',
    text: 'Four chairs stand in a circle. New guests take the next free chair behind the last guest. Whoever has waited longest leaves. If chairs stood in a row, the last chair would soon be taken while the first ones are empty. In a circle, the chair after the last one is simply the first again. You only need to know where the longest waiting guest sits, and how many guests there are.'
  },
  guessFirst: {
    question: 'The array has $4$ places, `first` is $2$, and $3$ values are inside. Where does the next one go?',
    choices: ['Place $5$', 'Place $1$', 'Place $3$'],
    correctIndex: 1,
    explanation: 'Places $2$, $3$ and $0$ are used. $(2 + 3)$ mod $4$ is $1$.'
  },
  onlyOneNote: 'You could shift all values to the left after each pop. Then a pop costs a step for each value, instead of one step.',
  approaches: [
    {
      id: 'ring',
      name: 'An array used as a ring',
      wasteful: null,
      idea: 'Remember where the front is and how many values there are. The place behind the last value follows from both, going round with `mod`.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'class ArrayQueue {',
        '    vector<int> data;',
        '    int places;',
        '    int first;',
        '    int count;',
        'public:',
        '    ArrayQueue(int size) {',
        '        places = size;',
        '        data.resize(places);',
        '        first = 0;',
        '        count = 0;',
        '    }',
        '    void push(int x) {',
        '        if (count == places) {',
        '            return;',
        '        }',
        '        data[(first + count) % places] = x;',
        '        count++;',
        '    }',
        '    int pop() {',
        '        if (count == 0) {',
        '            return -1;',
        '        }',
        '        int x = data[first];',
        '        first = (first + 1) % places;',
        '        count--;',
        '        return x;',
        '    }',
        '    int peek() {',
        '        if (count == 0) {',
        '            return -1;',
        '        }',
        '        return data[first];',
        '    }',
        '    bool isEmpty() {',
        '        return count == 0;',
        '    }',
        '};'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What moves in a queue?',
          answer: 'Both ends. New values come at the back, old ones leave at the front.',
          choices: [
            { text: 'Both the front and the back', why: 'Both walk in the same direction.', right: true },
            { text: 'Only the back', why: 'That is a stack.' },
            { text: 'All the values', why: 'They stay where they are. Only the marks move.' }
          ],
          code: ['add at the back, take from the front, go round at the end of the array'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which things must the queue be able to do?',
          answer: 'Add at the back, take from the front, look at the front.',
          choices: [
            { text: 'Push, pop and peek', why: 'None of them needs a loop.', right: true },
            { text: 'Insert anywhere', why: 'That would not be a queue.' },
            { text: 'Sort', why: 'The order of arrival stays.' }
          ],
          code: ['push(x): write x behind the last value', 'pop(): take the value at the front', 'peek(): read the value at the front'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How does the front move by one place, going round at the end?',
          answer: '`first = (first + 1) mod places`.',
          choices: [
            { text: 'Add $1$, then take it mod `places`', why: 'After the last place comes place $0$.', right: true },
            { text: 'Add $1$ only', why: 'Then it leaves the array.' },
            { text: 'Set it to $0$', why: 'Only when it was on the last place.' }
          ],
          code: ['push(x): write x behind the last value', 'pop(): x = data[first], then first = (first + 1) mod places', 'peek(): read data[first]'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store besides the array?',
          answer: 'Where the front is, and how many values there are.',
          choices: [
            { text: '`first` and `count`', why: 'The free place behind the last value is `first + count`, going round.', right: true },
            { text: 'Only `first`', why: 'Then you would not know where to add.' },
            { text: 'The age of each value', why: 'Their places show the order.' }
          ],
          code: [plan[0], plan[1], plan[2], ...plan.slice(4, 7), ...plan.slice(8, 13), plan[14]],
          added: [0, 1, 3, 4, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why count, and not just store the place of the back?',
          answer: 'With a full and with an empty ring, both marks would stand the same way.',
          choices: [
            { text: 'Full and empty would look alike', why: 'The count tells them apart.', right: true },
            { text: 'The back is not needed', why: 'It is, to add new values.' },
            { text: 'Counting is faster', why: 'Both are one step.' }
          ],
          code: [...plan.slice(0, 7), ...plan.slice(8, 13), plan[14]],
          added: [3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What if all places are in use?',
          answer: 'Then nothing can be added until someone leaves.',
          choices: [
            { text: 'Refuse the new value', why: 'Writing would destroy the oldest one.', right: true },
            { text: 'Write it anyway', why: 'It would land on the front, which is still in use.' },
            { text: 'It cannot happen', why: 'The array has a fixed size.' }
          ],
          code: plan,
          added: [7, 13, 15, 16]
        }
      ],
      generateSteps({ calls }) {
        const places = 4;
        const steps = [];
        const data = Array(places).fill('·');
        const out = [];
        let [first, count, asks] = [0, 0, 0];
        const used = () => Array.from({ length: count }, (_, i) => (first + i) % places);
        const push = (k, o) => steps.push({ items: data.map((val, i) => ({ id: i, val })), sorted: used(), pointers: count ? { first } : {}, trays: [tray('calls', calls.map(showCall), k >= 0 && k < calls.length ? [k] : []), tray('returned', out)], vars: { first, count }, ...o });
        push(-1, { say: 'The queue is empty. It will begin at place 0.', pseudoLine: [0, 1], cppLine: [10, 11, 12, 13] });
        calls.forEach(([name, x], k) => {
          if (name === 'push') {
            const at = (first + count) % places;
            if (asks < 4 && first > 0) {
              asks++;
              push(k, { say: `push ${x}: find the place behind the last value.`, pseudoLine: [2, 3], cppLine: [15, 16], ask: ask(`first is ${first} and count is ${count}. Where does ${x} go?`, [`Place ${at}`, `(${first} + ${count}) mod ${places} is ${at}.`, true], [`Place ${first + count}`, 'The array has only places 0 to 3.'], [`Place ${first}`, 'There the oldest value stands, or stood last.'], [`Place ${(at + 1) % places}`, 'Count again from first.'], [`Place ${(at + 2) % places}`, 'Count again from first.']) });
            }
            data[at] = x;
            count++;
            push(k, { say: `push ${x}: it goes to place ${at}.`, active: [at], pseudoLine: [4, 5], cppLine: [19, 20] });
            return;
          }
          const v = data[first];
          if (asks < 2) {
            asks++;
            const last = data[(first + count - 1) % places];
            push(k, { say: `Next call: ${name}. first stands on place ${first}.`, pseudoLine: name === 'pop' ? [6, 7] : [12, 13], cppLine: name === 'pop' ? [22, 23] : [31, 32], ask: ask(`What does ${name} return?`, [`${v}`, 'It stands at the front.', true], [`${last}`, 'That is the newest one.'], ['-1', 'That is the sign for an empty queue.'], ['0', 'There is a value at the front.']) });
          }
          out.push(v);
          if (name === 'pop') {
            const old = first;
            first = (first + 1) % places;
            count--;
            push(k, { say: `pop returns ${v}. first goes from ${old} to ${first}.`, active: [old], pseudoLine: [8, 9, 10, 11], cppLine: [26, 27, 28, 29] });
          } else push(k, { say: `peek returns ${v}. Nothing changes.`, active: [first], pseudoLine: 14, cppLine: 35 });
        });
        push(calls.length, { say: `All calls are done. ${count} ${count === 1 ? 'value is' : 'values are'} still inside.`, pseudoLine: [15, 16], cppLine: [37, 38], result: [...out] });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting `mod`, so that the marks leave the array.',
    'Not telling a full ring from an empty one.',
    'Shifting all values after each pop.'
  ],
  quiz: [
    {
      q: 'The array has $5$ places and `first` is $4$. Where is `first` after a pop?',
      choices: [
        { text: '$0$', why: '$(4 + 1)$ mod $5$ is $0$.', right: true },
        { text: '$5$', why: 'There is no place $5$.' },
        { text: '$3$', why: 'It moves forwards.' }
      ]
    },
    {
      q: 'Is the old value erased by a pop?',
      choices: [
        { text: 'It is not. Its place just counts as free', why: 'The next push there writes over it.', right: true },
        { text: 'It is set to $0$', why: 'Nobody writes there.' },
        { text: 'The array gets shorter', why: 'Its size is fixed.' }
      ]
    },
    {
      q: 'The queue is full. What helps, if values must not be lost?',
      choices: [
        { text: 'A larger array, with the values copied in order from `first`', why: 'That is what growing queues do.', right: true },
        { text: 'Moving `first` back', why: 'That place is in use.' },
        { text: 'Overwriting the front', why: 'Then the oldest value is lost.' }
      ]
    }
  ],
  cost: {
    time: '$O(1)$',
    timeExplain: 'Each call touches one place and at most two numbers.',
    space: '$O(n)$',
    spaceExplain: 'The array with its $n$ places.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/implement-queue-using-arrays',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/stacks-and-queues/implement-a-queue-using-an-array'
  }
};
