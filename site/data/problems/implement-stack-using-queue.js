// A question on a step: [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });
const showCall = ([name, x]) => (x === undefined ? name : `${name} ${x}`);

const plan = [
  'line = empty queue',
  'procedure push(x):',
  '  add x to the back of line',
  '  repeat (size of line - 1) times:',
  '    move the front of line to the back',
  'procedure pop():',
  '  if line is empty: return -1',
  '  remove the front of line and return it',
  'procedure top():',
  '  if line is empty: return -1',
  '  return the front of line'
];

export default {
  slug: 'implement-stack-using-queue',
  topic: 'stacks-queues',
  title: 'Implement Stack using Queue',
  summary: 'Build a stack, but use only a queue to store the values. `push` puts a value on top, `pop` takes the newest one away, and `top` only looks at it.',
  defaultInput: { calls: [['push', 4], ['push', 7], ['push', 2], ['pop'], ['top'], ['push', 9], ['pop']] },
  extraInputs: [{ calls: [['push', 5], ['pop']] }, { calls: [['push', 1], ['push', 2], ['pop'], ['pop']] }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const calls = [['push', pool.pop()], ['push', pool.pop()]];
    let size = 2;
    while (calls.length < 7) {
      const roll = Math.random();
      if (size === 0 || (size < 4 && roll < 0.45)) { calls.push(['push', pool.pop()]); size++; } else if (roll < 0.85) { calls.push(['pop']); size--; } else calls.push(['top']);
    }
    return { calls };
  },
  expected({ calls }) {
    const [kept, out] = [[], []];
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
    '    QueueStack mine;',
    '    stack<int> ref;',
    '    for (int i = 0; i < 100; ++i) {',
    '      int roll = rand() % 5;',
    '      if (roll < 2) { int x = rand() % 1000; mine.push(x); ref.push(x); }',
    '      else if (roll == 2) { int want = ref.empty() ? -1 : ref.top(); if (!ref.empty()) ref.pop(); if (mine.pop() != want) return 1; }',
    '      else if (mine.top() != (ref.empty() ? -1 : ref.top())) return 1;',
    '    }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A queue gives the oldest first, a stack the newest. How can one play the other?',
    uses: [
      { title: 'Building with what you have', detail: 'If a system offers only one kind of store, you must get the other from it.' },
      { title: 'Paying early or late', detail: 'The work of turning the order can be done when adding or when taking. Here it is done when adding.' }
    ]
  },
  story: {
    title: 'Let the new one go to the front',
    text: 'People stand in a line, and you want the newest one to be served first. When someone new comes to the back, ask everyone before them to go to the back, one after the other. After that, the new one stands at the front, and the others stand behind in the same order as before. If the line was in the right order, it is again. So taking is easy, for the newest is always at the front.'
  },
  guessFirst: {
    question: 'The line is $7, 4$ with the front on the left. You push $2$ and move the others behind it. What is the line?',
    choices: ['$2, 7, 4$', '$2, 4, 7$', '$7, 4, 2$'],
    correctIndex: 0,
    explanation: '$7$ goes to the back first, then $4$. Their order stays.'
  },
  onlyOneNote: 'With two queues you can do the same: add the new value to the empty one, pour the other one behind it, and swap the names.',
  approaches: [
    {
      id: 'turn-on-push',
      name: 'Turn the line on every push',
      wasteful: null,
      idea: 'After adding a value at the back, move all the others behind it. The newest value then stands at the front.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <queue>',
        'using namespace std;',
        '',
        'class QueueStack {',
        '    queue<int> line;',
        'public:',
        '    void push(int x) {',
        '        line.push(x);',
        '        int others = (int)line.size() - 1;',
        '        for (int i = 0; i < others; i++) {',
        '            line.push(line.front());',
        '            line.pop();',
        '        }',
        '    }',
        '    int pop() {',
        '        if (line.empty()) {',
        '            return -1;',
        '        }',
        '        int x = line.front();',
        '        line.pop();',
        '        return x;',
        '    }',
        '    int top() {',
        '        if (line.empty()) {',
        '            return -1;',
        '        }',
        '        return line.front();',
        '    }',
        '};'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Where must the newest value stand so that `pop` is easy?',
          answer: 'At the front of the queue.',
          choices: [
            { text: 'At the front', why: 'That is the only place a queue gives away.', right: true },
            { text: 'At the back', why: 'There it arrives, but there it cannot be taken.' },
            { text: 'In the middle', why: 'Nobody can reach the middle.' }
          ],
          code: ['keep the newest value at the front of the queue'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats inside of `push`?',
          answer: 'The front goes to the back, once for each older value.',
          choices: [
            { text: 'Moving the front to the back', why: 'Until the new value has come to the front.', right: true },
            { text: 'Adding the new value again', why: 'It is added once.' },
            { text: 'Sorting the line', why: 'Only the time of arrival counts.' }
          ],
          code: ['push(x): add x, then move all the others behind it', 'pop(): take the front', 'top(): read the front'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How often must the front be moved?',
          answer: 'As often as there are older values: size minus one.',
          choices: [
            { text: 'Size minus one', why: 'The new value itself must not be moved.', right: true },
            { text: 'As often as the size', why: 'Then the line would be as before, with the new one at the back.' },
            { text: 'Once', why: 'Only with one older value.' }
          ],
          code: ['push(x):', '  add x to the back', '  (size - 1) times: move the front to the back', 'pop(): take the front', 'top(): read the front'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What is stored?',
          answer: 'Only the queue.',
          choices: [
            { text: 'One queue', why: 'Its order from the front is the stack from the top.', right: true },
            { text: 'A queue and the place of the newest', why: 'The newest is always at the front.' },
            { text: 'Two queues', why: 'That works too, but one is enough.' }
          ],
          code: [...plan.slice(0, 5), 'pop(): take the front', 'top(): read the front'],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'Do `pop` and `top` have to search?',
          answer: 'They do not. All the work was done in `push`.',
          choices: [
            { text: 'They just use the front', why: 'The newest value stands there.', right: true },
            { text: 'They turn the line too', why: 'It is in the right order already.' },
            { text: 'They look at the back', why: 'There the oldest one stands.' }
          ],
          code: [...plan.slice(0, 6), plan[7], plan[8], plan[10]],
          added: [5, 6, 7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What if the stack is empty?',
          answer: 'Return $-1$ as the agreed sign.',
          choices: [
            { text: 'Check first and return $-1$', why: 'An empty queue has no front.', right: true },
            { text: 'Return $0$', why: '$0$ could be a real value.' },
            { text: 'Nothing special', why: 'Reading the front of an empty queue is a mistake.' }
          ],
          code: plan,
          added: [6, 9]
        }
      ],
      generateSteps({ calls }) {
        const steps = [];
        const line = [];
        const out = [];
        let asks = 0;
        const push = (k, o, lit = []) => steps.push({ items: [], trays: [tray('calls', calls.map(showCall), k >= 0 && k < calls.length ? [k] : []), tray('line (front on the left)', line, lit), tray('returned', out)], vars: { size: line.length }, ...o });
        push(-1, { say: 'The queue is empty.', pseudoLine: 0, cppLine: 4 });
        calls.forEach(([name, x], k) => {
          if (name === 'push') {
            line.push(x);
            const others = line.length - 1;
            const o = { say: `push ${x}: add it at the back.`, pseudoLine: [1, 2], cppLine: [6, 7] };
            if (others > 0 && asks < 2) {
              asks++;
              o.ask = ask(`${x} stands at the back of ${line.length} values. How often must the front go to the back?`, [`${others} ${others === 1 ? 'time' : 'times'}`, `Once for each value before ${x}.`, true], [`${others + 1} times`, `Then ${x} would be moved too and stand at the back again.`], ['0 times', `Then ${x} would be taken last.`]);
            }
            push(k, o, [others]);
            for (let i = 0; i < others; i++) {
              const v = line.shift();
              line.push(v);
              push(k, { say: `${v} goes from the front to the back.`, pseudoLine: [3, 4], cppLine: [8, 9, 10, 11] }, [line.length - 1]);
            }
            return;
          }
          const v = line[0];
          if (asks < 4) {
            asks++;
            push(k, { say: `Next call: ${name}.`, pseudoLine: name === 'pop' ? [5, 6] : [8, 9], cppLine: name === 'pop' ? [14, 15] : [22, 23], ask: ask(`What does ${name} return?`, [`${v}`, 'The newest value stands at the front.', true], [`${line.at(-1)}`, 'It stands at the back, so it is the oldest.'], ['-1', 'That is the sign for an empty stack.'], ['0', 'There is a value at the front.']) });
          }
          if (name === 'pop') line.shift();
          out.push(v);
          push(k, name === 'pop' ? { say: `pop takes ${v} from the front.`, pseudoLine: 7, cppLine: [18, 19, 20] } : { say: `top reads ${v} at the front. Nothing changes.`, pseudoLine: 10, cppLine: 26 }, name === 'pop' ? [] : [0]);
        });
        push(calls.length, { say: `All calls are done. ${line.length} ${line.length === 1 ? 'value is' : 'values are'} still inside.`, pseudoLine: 0, cppLine: 28, result: [...out] });
        return steps;
      }
    }
  ],
  slips: [
    'Moving one value too many. Then the new one lands at the back again.',
    'Reading the size again inside of the loop after changing it in between. Fix the number of moves first.',
    'Taking from an empty queue without a check.'
  ],
  quiz: [
    {
      q: 'What does a push cost when $n$ values are inside?',
      choices: [
        { text: 'About $n$ steps', why: 'All of them go to the back once.', right: true },
        { text: 'One step', why: 'That is what a pop costs.' },
        { text: 'About $n^2$ steps', why: 'Each value is moved only once per push.' }
      ]
    },
    {
      q: 'You want fast pushes instead. What must `pop` do then?',
      choices: [
        { text: 'Move all but the last value to the back, then take the front', why: 'The work is just done later.', right: true },
        { text: 'Take the front at once', why: 'That would be the oldest.' },
        { text: 'It is not possible', why: 'It is. You only choose when to pay.' }
      ]
    },
    {
      q: 'After push $1$, push $2$, push $3$: what is the line, front first?',
      choices: [
        { text: '$3, 2, 1$', why: 'Newest first, just like the stack from its top.', right: true },
        { text: '$1, 2, 3$', why: 'That is a plain queue.' },
        { text: '$3, 1, 2$', why: 'The older ones keep their order: $2$ before $1$.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'For a push. `pop` and `top` take $O(1)$.',
    space: '$O(n)$',
    spaceExplain: 'One place for each value.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/implement-stack-using-queue',
    blog: null
  }
};
