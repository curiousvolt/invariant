// A question on a step: [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });
const showCall = ([name, x]) => (x === undefined ? name : `${name} ${x}`);

const plan = [
  'incoming = empty stack, outgoing = empty stack',
  'procedure push(x):',
  '  push x onto incoming',
  'procedure pour():',
  '  if outgoing is not empty: return',
  '  while incoming is not empty:',
  '    move the top of incoming onto outgoing',
  'procedure pop():',
  '  pour()',
  '  if outgoing is empty: return -1',
  '  remove the top of outgoing and return it',
  'procedure peek():',
  '  pour()',
  '  if outgoing is empty: return -1',
  '  return the top of outgoing'
];

export default {
  slug: 'implement-queue-using-stack',
  topic: 'stacks-queues',
  title: 'Implement Queue using Stack',
  summary: 'Build a queue, but use only stacks to store the values. `push` adds a value at the back, `pop` takes the oldest one away, and `peek` only looks at it.',
  defaultInput: { calls: [['push', 4], ['push', 7], ['push', 2], ['pop'], ['push', 9], ['peek'], ['pop'], ['pop'], ['pop']] },
  extraInputs: [{ calls: [['push', 5], ['pop']] }, { calls: [['push', 1], ['push', 2], ['peek'], ['pop']] }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const calls = [['push', pool.pop()], ['push', pool.pop()]];
    let size = 2;
    while (calls.length < 8) {
      const roll = Math.random();
      if (size === 0 || (size < 4 && roll < 0.45)) { calls.push(['push', pool.pop()]); size++; } else if (roll < 0.85) { calls.push(['pop']); size--; } else calls.push(['peek']);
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
    '    StackQueue mine;',
    '    queue<int> ref;',
    '    for (int i = 0; i < 200; ++i) {',
    '      int roll = rand() % 5;',
    '      if (roll < 2) { int x = rand() % 1000; mine.push(x); ref.push(x); }',
    '      else if (roll == 2) { int want = ref.empty() ? -1 : ref.front(); if (!ref.empty()) ref.pop(); if (mine.pop() != want) return 1; }',
    '      else if (mine.peek() != (ref.empty() ? -1 : ref.front())) return 1;',
    '    }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A stack turns the order around. Do it twice, and the order is right again.',
    uses: [
      { title: 'Paying once in a while', detail: 'Most calls are cheap, and now and then one is expensive. Seen over all calls, each value costs only a few steps.' },
      { title: 'Two sides', detail: 'One part takes things in, the other gives them out. They meet only when the outgoing side is empty.' }
    ]
  },
  story: {
    title: 'In-tray and out-tray',
    text: 'Letters arrive and are laid on the in-tray, the newest on top. You should answer the oldest first, and it lies at the bottom. So turn the whole pile over onto the out-tray: now the oldest is on top. Work through the out-tray. New letters go to the in-tray meanwhile. Only when the out-tray is empty do you turn the in-tray over again.'
  },
  guessFirst: {
    question: 'The out-tray holds two letters, the in-tray three newer ones. Which one is next?',
    choices: ['The top of the out-tray', 'The top of the in-tray', 'The bottom of the in-tray'],
    correctIndex: 0,
    explanation: 'All letters on the out-tray are older than those on the in-tray.'
  },
  onlyOneNote: 'You could also turn the piles on every push so that the oldest is always on top. Then each push costs about $n$ steps.',
  approaches: [
    {
      id: 'two-stacks',
      name: 'One stack in, one stack out',
      wasteful: null,
      idea: 'Push onto one stack and pop from the other. When the second one is empty, pour the first into it. That turns the order around.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <stack>',
        'using namespace std;',
        '',
        'class StackQueue {',
        '    stack<int> incoming;',
        '    stack<int> outgoing;',
        '    void pour() {',
        '        if (!outgoing.empty()) {',
        '            return;',
        '        }',
        '        while (!incoming.empty()) {',
        '            outgoing.push(incoming.top());',
        '            incoming.pop();',
        '        }',
        '    }',
        'public:',
        '    void push(int x) {',
        '        incoming.push(x);',
        '    }',
        '    int pop() {',
        '        pour();',
        '        if (outgoing.empty()) {',
        '            return -1;',
        '        }',
        '        int x = outgoing.top();',
        '        outgoing.pop();',
        '        return x;',
        '    }',
        '    int peek() {',
        '        pour();',
        '        if (outgoing.empty()) {',
        '            return -1;',
        '        }',
        '        return outgoing.top();',
        '    }',
        '};'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What happens to the order when you pour one stack into another?',
          answer: 'It is turned around. The oldest value comes to the top.',
          choices: [
            { text: 'It is turned around', why: 'What was at the bottom is on top now.', right: true },
            { text: 'It stays the same', why: 'The top goes first and ends at the bottom.' },
            { text: 'It gets mixed up', why: 'It is exactly reversed.' }
          ],
          code: ['collect in one stack, pour it over to take the oldest first'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Where is a loop needed?',
          answer: 'Only in pouring.',
          choices: [
            { text: 'In pouring', why: 'It moves one value after the other.', right: true },
            { text: 'In `push`', why: 'A push just adds one value.' },
            { text: 'In every call', why: 'Most calls need no pouring.' }
          ],
          code: ['push(x): push x onto incoming', 'pour(): move all of incoming onto outgoing', 'pop(): take the top of outgoing', 'peek(): read the top of outgoing'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What is one step of pouring?',
          answer: 'Take the top of `incoming` and push it onto `outgoing`.',
          choices: [
            { text: 'Top of the one onto the other', why: 'A stack gives away only its top.', right: true },
            { text: 'Bottom of the one onto the other', why: 'Nobody can reach the bottom.' },
            { text: 'Copy the value and leave it', why: 'Then it would be in the queue twice.' }
          ],
          code: ['push(x): push x onto incoming', 'pour():', '  while incoming is not empty:', '    move the top of incoming onto outgoing', 'pop(): pour if needed, take the top of outgoing', 'peek(): pour if needed, read the top of outgoing'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'Two stacks.',
          choices: [
            { text: '`incoming` and `outgoing`', why: 'Together they hold the queue: the older part in `outgoing`.', right: true },
            { text: 'One stack', why: 'You need a second one to turn the order.' },
            { text: 'Two stacks and the age of each value', why: 'The places show the age.' }
          ],
          code: [...plan.slice(0, 4), ...plan.slice(5, 7), 'pop(): pour if needed, take the top of outgoing', 'peek(): pour if needed, read the top of outgoing'],
          added: [0, 1, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'When may you pour?',
          answer: 'Only when `outgoing` is empty.',
          choices: [
            { text: 'When `outgoing` is empty', why: 'Otherwise newer values would land on top of older ones.', right: true },
            { text: 'At every pop', why: 'With values left in `outgoing`, the order would break.' },
            { text: 'When `incoming` is full', why: 'A stack here has no limit.' }
          ],
          code: [...plan.slice(0, 9), plan[10], plan[11], plan[12], plan[14]],
          added: [4, 7, 8, 9, 10, 11, 12]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'After pouring, `outgoing` is still empty. What does it mean?',
          answer: 'The whole queue is empty.',
          choices: [
            { text: 'There is no value at all', why: 'So return $-1$ as a sign.', right: true },
            { text: 'Pour once more', why: '`incoming` was empty too.' },
            { text: 'The values are lost', why: 'There were none.' }
          ],
          code: plan,
          added: [9, 13]
        }
      ],
      generateSteps({ calls }) {
        const steps = [];
        const [inc, outg, out] = [[], [], []];
        let asks = 0;
        const push = (k, o, lit = {}) => steps.push({ items: [], trays: [tray('calls', calls.map(showCall), k >= 0 && k < calls.length ? [k] : []), tray('incoming (top on the right)', inc, lit.i ?? []), tray('outgoing (top on the right)', outg, lit.o ?? []), tray('returned', out)], vars: {}, ...o });
        push(-1, { say: 'Both stacks are empty.', pseudoLine: 0, cppLine: [4, 5] });
        calls.forEach(([name, x], k) => {
          if (name === 'push') {
            inc.push(x);
            push(k, { say: `push ${x}: onto incoming.`, pseudoLine: [1, 2], cppLine: [16, 17] }, { i: [inc.length - 1] });
            return;
          }
          const must = !outg.length;
          const o = { say: `Next call: ${name}. outgoing is ${must ? 'empty' : 'not empty'}.`, pseudoLine: [name === 'pop' ? 8 : 12, 4], cppLine: [name === 'pop' ? 20 : 29, 7] };
          if (asks < 4) {
            asks++;
            const v = must ? inc[0] : outg.at(-1);
            o.ask = ask(`${name} is called. What happens?`, [must ? `Pour first, then ${v} is on top` : `${v} is taken from outgoing at once`.replace('taken', name === 'pop' ? 'taken' : 'read'), must ? 'The oldest value lies at the bottom of incoming.' : 'It is older than all in incoming.', true], must ? [`${inc.at(-1)} is ${name === 'pop' ? 'taken' : 'read'} from incoming`, inc.length > 1 ? 'That is the newest value.' : 'Values leave only through outgoing.'] : ['Pour first', 'Newer values would land on top of older ones.'], ['Nothing, the queue is empty', 'There are values inside.']);
          }
          push(k, o);
          if (must) {
            while (inc.length) {
              const v = inc.pop();
              outg.push(v);
              push(k, { say: `Pour: ${v} goes onto outgoing.`, pseudoLine: [5, 6], cppLine: [10, 11, 12] }, { o: [outg.length - 1] });
            }
          }
          const v = outg.at(-1);
          out.push(v);
          if (name === 'pop') outg.pop();
          push(k, name === 'pop' ? { say: `pop takes ${v} from outgoing.`, pseudoLine: 10, cppLine: [24, 25, 26] } : { say: `peek reads ${v}. Nothing changes.`, pseudoLine: 14, cppLine: 33 }, name === 'pop' ? {} : { o: [outg.length - 1] });
        });
        push(calls.length, { say: `All calls are done. ${inc.length + outg.length} ${inc.length + outg.length === 1 ? 'value is' : 'values are'} still inside.`, pseudoLine: 0, cppLine: [4, 5], result: [...out] });
        return steps;
      }
    }
  ],
  slips: [
    'Pouring although `outgoing` still has values.',
    'Pouring back after each pop. That works but costs far more.',
    'Pouring only part of `incoming`. The oldest value would stay behind.'
  ],
  quiz: [
    {
      q: 'How often is each value moved in all, at most?',
      choices: [
        { text: 'Pushed twice and popped twice', why: 'Once per stack. So each value costs about four steps in its whole life.', right: true },
        { text: 'At every pop', why: 'Once in `outgoing`, it stays there until it leaves.' },
        { text: 'As often as there are values', why: 'It changes the stack only once.' }
      ]
    },
    {
      q: '`outgoing` has $5$ on top, and you push $8$. What does `peek` return?',
      choices: [
        { text: '$5$', why: '$8$ waits in `incoming`.', right: true },
        { text: '$8$', why: 'It is the newest.' },
        { text: '$-1$', why: 'The queue is not empty.' }
      ]
    },
    {
      q: 'A single pop can take $n$ steps. Why is it still called cheap?',
      choices: [
        { text: 'Such a pop happens rarely, and the many cheap ones pay for it', why: 'Over all calls it is a few steps each.', right: true },
        { text: '$n$ is always small', why: 'It can be large.' },
        { text: 'Pouring is done by the machine', why: 'All steps are.' }
      ]
    }
  ],
  cost: {
    time: '$O(1)$',
    timeExplain: 'On average over all calls. A single pop with pouring can take $O(n)$.',
    space: '$O(n)$',
    spaceExplain: 'One place for each value.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/implement-queue-using-stack',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/stacks-and-queues/implement-a-queue-using-stacks'
  }
};
