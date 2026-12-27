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

export default {
  slug: 'implement-stack-using-arrays',
  topic: 'stacks-queues',
  title: 'Implement Stack using Arrays',
  summary: 'Build a stack on top of a plain array. `push` puts a value on top, `pop` takes the top value away, and `top` only looks at it.',
  defaultInput: { calls: [['push', 4], ['push', 7], ['top'], ['push', 2], ['pop'], ['pop'], ['push', 9], ['top']] },
  extraInputs: [{ calls: [['push', 5], ['pop']] }, { calls: [['push', 1], ['push', 2], ['pop'], ['pop']] }],
  makeInput() {
    return { calls: makeCalls(['push', 'pop', 'top'], 7 + Math.floor(Math.random() * 3), 5) };
  },
  expected({ calls }) {
    const kept = [];
    const out = [];
    for (const [name, x] of calls) {
      if (name === 'push') kept.push(x);
      else out.push(name === 'pop' ? kept.pop() : kept[kept.length - 1]);
    }
    return out;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <stack>',
    'int main() {',
    '  for (int t = 0; t < 300; ++t) {',
    '    ArrayStack mine;',
    '    stack<int> ref;',
    '    for (int i = 0; i < 200; ++i) {',
    '      if (mine.isEmpty() != ref.empty()) return 1;',
    '      int roll = rand() % 5;',
    '      if (roll < 2 && ref.size() < 100) { int x = rand() % 1000; mine.push(x); ref.push(x); }',
    '      else if (roll == 2) { int want = ref.empty() ? -1 : ref.top(); if (!ref.empty()) ref.pop(); if (mine.pop() != want) return 1; }',
    '      else if (mine.top() != (ref.empty() ? -1 : ref.top())) return 1;',
    '    }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A stack needs no moving parts. An array and one single number are enough.',
    uses: [
      { title: 'Undo', detail: 'Every change is put on a stack. Undo takes back the newest one first.' },
      { title: 'Calls inside a program', detail: 'When a function calls another, the computer keeps its place on a stack, which is exactly such an array with one moving mark.' }
    ]
  },
  story: {
    title: 'The array never notices',
    text: 'When you pop, the old value stays in the array. Only the mark that says "this is the top" moves down by one. What lies above the mark simply does not count any more, and the next push writes over it. So removing something costs nothing, because nothing is removed.'
  },
  guessFirst: {
    question: 'You push $1$, $2$ and $3$, pop twice, and push $8$. What is in the stack, from bottom to top?',
    choices: ['$1, 2, 8$', '$1, 8$', '$3, 8$'],
    correctIndex: 1,
    explanation: 'The two pops take away $3$ and $2$. Only $1$ is left, and $8$ goes on top of it.'
  },
  onlyOneNote: 'There is one natural way: the bottom of the stack at the start of the array, the top at the end that grows.',
  approaches: [
    {
      id: 'one-mark',
      name: 'An array and a mark',
      wasteful: null,
      idea: 'Keep an array and the position of the top value. Push moves the mark up and writes. Pop reads and moves the mark down.',
      hasCallStack: false,
      pseudo: [
        'data = array of size 100',
        'topAt = -1',
        'procedure push(x):',
        '  topAt = topAt + 1',
        '  data[topAt] = x',
        'procedure pop():',
        '  if topAt == -1:',
        '    return -1',
        '  x = data[topAt]',
        '  topAt = topAt - 1',
        '  return x',
        'procedure top():',
        '  if topAt == -1:',
        '    return -1',
        '  return data[topAt]',
        'procedure isEmpty():',
        '  return topAt == -1'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'class ArrayStack {',
        '    vector<int> data;',
        '    int topAt;',
        'public:',
        '    ArrayStack() {',
        '        data.resize(100);',
        '        topAt = -1;',
        '    }',
        '    void push(int x) {',
        '        topAt++;',
        '        data[topAt] = x;',
        '    }',
        '    int pop() {',
        '        if (topAt == -1) {',
        '            return -1;',
        '        }',
        '        int x = data[topAt];',
        '        topAt--;',
        '        return x;',
        '    }',
        '    int top() {',
        '        if (topAt == -1) {',
        '            return -1;',
        '        }',
        '        return data[topAt];',
        '    }',
        '    bool isEmpty() {',
        '        return topAt == -1;',
        '    }',
        '};'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'At which end of the array should the top of the stack be?',
          answer: 'At the end of the used part. There you can add and remove without moving anything.',
          choices: [
            { text: 'Behind the last value', why: 'Adding and removing touches only one place.', right: true },
            { text: 'At position $0$', why: 'Then all other values must move for each push.' },
            { text: 'It does not matter', why: 'It decides whether a push costs one step or as many as there are values.' }
          ],
          code: ['keep the values in an array, the newest one last'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which three things must the stack be able to do?',
          answer: 'Put a value on top, take the top value away, and look at it.',
          choices: [
            { text: 'Push, pop and look at the top', why: 'All three touch only the top.', right: true },
            { text: 'Insert, delete and sort', why: 'A stack never changes its middle.' },
            { text: 'Push, and read any position', why: 'Only the top can be reached.' }
          ],
          code: ['push(x): write x after the last value', 'pop(): take the last value away', 'top(): read the last value'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The mark stands on position $2$. You push a $9$. What happens, in which order?',
          answer: 'The mark moves to $3$, then $9$ is written there.',
          choices: [
            { text: 'First move the mark, then write', why: 'Position $2$ still holds a value that is in use.', right: true },
            { text: 'First write, then move the mark', why: 'That would overwrite the present top.' },
            { text: 'Only write, the array knows its end', why: 'Without the mark nobody knows where the top is.' }
          ],
          code: ['push(x): topAt = topAt + 1, then data[topAt] = x', 'pop(): take the last value away', 'top(): read the last value'],
          added: [0]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What has to be stored, besides the array?',
          answer: 'One number: the position of the top value.',
          choices: [
            { text: 'The position of the top', why: 'It also tells how many values there are, which is one more.', right: true },
            { text: 'The smallest value', why: 'Nobody asks for it.' },
            { text: 'A mark on each place that is in use', why: 'The used places are always those from $0$ to the top.' }
          ],
          code: ['data = array of size 100', 'topAt = -1', 'procedure push(x):', '  topAt = topAt + 1', '  data[topAt] = x', 'pop(): take the last value away', 'top(): read the last value'],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '5. The decision (condition)',
          question: '`pop` should return the value and remove it. How does it remove it?',
          answer: 'By moving the mark down. The value may stay in the array.',
          choices: [
            { text: '`topAt = topAt - 1`', why: 'Everything above the mark is no longer part of the stack.', right: true },
            { text: 'By writing a $0$ into the place', why: 'A $0$ could be a real value, and it is not needed.' },
            { text: 'By making a shorter copy of the array', why: 'That costs a step for each value.' }
          ],
          code: ['data = array of size 100', 'topAt = -1', 'procedure push(x):', '  topAt = topAt + 1', '  data[topAt] = x', 'procedure pop():', '  x = data[topAt]', '  topAt = topAt - 1', '  return x', 'top(): read the last value'],
          added: [5, 6, 7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The stack is empty and somebody calls `pop`. What does `topAt` tell you?',
          answer: 'It is $-1$. Then there is nothing to return, so give back $-1$ as a sign.',
          choices: [
            { text: 'It is $-1$, so return the agreed sign', why: 'Without this check, position $-1$ would be read.', right: true },
            { text: 'It is $0$', why: 'Then there would be one value, at position $0$.' },
            { text: 'It is unknown', why: 'It was set to $-1$ at the start and is always right.' }
          ],
          code: ['data = array of size 100', 'topAt = -1', 'procedure push(x):', '  topAt = topAt + 1', '  data[topAt] = x', 'procedure pop():', '  if topAt == -1:', '    return -1', '  x = data[topAt]', '  topAt = topAt - 1', '  return x', 'procedure top():', '  if topAt == -1:', '    return -1', '  return data[topAt]', 'procedure isEmpty():', '  return topAt == -1'],
          added: [6, 7, 12, 13]
        }
      ],
      generateSteps({ calls }) {
        const steps = [];
        const data = [];
        const out = [];
        let topAt = -1;
        let asks = 0;
        const most = Math.max(...calls.reduce((a, [name]) => [...a, a[a.length - 1] + (name === 'push' ? 1 : name === 'pop' ? -1 : 0)], [0]));
        const push = (k, o) => steps.push({
          items: Array.from({ length: most }, (_, i) => ({ id: i, val: data[i] ?? '·' })), sorted: Array.from({ length: most }, (_, i) => i).filter((i) => i <= topAt), pointers: topAt >= 0 ? { topAt } : {},
          trays: [tray('calls', calls.map(showCall), k >= 0 ? [k] : []), tray('returned', out)], vars: { topAt, size: topAt + 1 }, ...o
        });
        push(-1, { say: 'The stack is empty. The mark topAt stands on -1, before the first place.', pseudoLine: [0, 1], cppLine: [4, 5, 8, 9] });
        calls.forEach(([name, x], k) => {
          if (name === 'push') {
            const old = data[topAt + 1];
            topAt++;
            data[topAt] = x;
            push(k, { say: `push ${x}: move the mark to ${topAt} and write ${x} there.${old === undefined ? '' : ` The old ${old} is overwritten.`}`, active: [topAt], pseudoLine: [3, 4], cppLine: [12, 13] });
            return;
          }
          const v = data[topAt];
          if (asks < 3 && topAt > 0) {
            asks++;
            push(k, {
              say: `Next call: ${name}. The mark stands on ${topAt}.`, ...(name === 'pop' ? { pseudoLine: [8, 9, 10], cppLine: [19, 20, 21] } : { pseudoLine: 14, cppLine: 27 }),
              ask: ask(`The mark stands on ${topAt}, and ${name} is called. What is returned, and where is the mark then?`,
                [`${v}, mark on ${name === 'pop' ? topAt - 1 : topAt}`, name === 'pop' ? 'pop reads the top and moves the mark down.' : 'top only looks.', true],
                [`${v}, mark on ${name === 'pop' ? topAt : topAt - 1}`, name === 'pop' ? 'Then the value would still be in the stack.' : 'That would take the value away.'],
                [`${data[0]}, mark on ${topAt - 1}`, `${data[0]} is at the bottom. Only the top can be reached.`],
                [`${v}, mark on ${topAt + 1}`, 'The mark moves up only for push.'])
            });
          }
          out.push(v);
          if (name === 'pop') topAt--;
          push(k, name === 'pop' ? { say: `pop returns ${v}. The mark moves down to ${topAt}. The ${v} stays in the array, but it no longer counts.`, active: [topAt + 1], pseudoLine: [8, 9, 10], cppLine: [19, 20, 21] } : { say: `top returns ${v}. Nothing changes.`, active: [topAt], pseudoLine: 14, cppLine: 27 });
        });
        push(calls.length, { say: `All calls are done. They returned ${out.join(', ') || 'nothing'}, and the stack holds ${topAt + 1} ${topAt === 0 ? 'value' : 'values'}.`, pseudoLine: 16, cppLine: 30, result: out });
        return steps;
      }
    }
  ],
  slips: [
    'Writing before moving the mark, which destroys the present top.',
    'Popping from an empty stack without a check.',
    'Returning the number of values as the position of the top. The top stands at one less.'
  ],
  quiz: [
    {
      q: '`topAt` is $4$. How many values are in the stack?',
      choices: [
        { text: '$5$', why: 'They stand on the positions 0 to 4.', right: true },
        { text: '$4$', why: 'Position 0 counts as well.' },
        { text: '$3$', why: 'The mark stands on the top value itself.' }
      ]
    },
    {
      q: 'After push 6, push 1, pop, push 3: what does `top` return?',
      choices: [
        { text: '$3$', why: 'It was put on top last.', right: true },
        { text: '$1$', why: 'It was taken away by pop.' },
        { text: '$6$', why: 'It lies under the 3.' }
      ]
    },
    {
      q: 'The array has $100$ places, all in use. What goes wrong with the next push?',
      choices: [
        { text: 'There is no place left, so it needs a check or a larger array', why: 'The mark would point past the end.', right: true },
        { text: 'The oldest value falls out', why: 'Nothing does that by itself.' },
        { text: 'Nothing, arrays grow by themselves', why: 'A plain array has a fixed size.' }
      ]
    }
  ],
  cost: {
    time: '$O(1)$',
    timeExplain: 'Each call touches one place and one number, however many values there are.',
    space: '$O(n)$',
    spaceExplain: 'One place for each value the stack can hold.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/implement-stack-using-arrays',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/stacks-and-queues/implement-a-stack-using-an-array'
  }
};
