// A question on a step: [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });
const showCall = ([name, x]) => (x === undefined ? name : `${name} ${x}`);

const plan = [
  'procedure compare(calls):',
  '  data = empty list, first = 0, answer = empty list',
  '  stack = empty list',
  '  for each call in calls:',
  '    if call is put x:',
  '      append x to stack, append x to data',
  '    else:',
  '      a = last value of stack, remove it',
  '      b = data[first], first = first + 1',
  '      append (a, b) to answer',
  '  return answer'
];

export default {
  slug: 'implementation-using-different-ds',
  topic: 'stacks-queues',
  title: 'Implementation using different DS',
  summary: 'A stack gives back the newest value first, a queue the oldest. Both can be built from an array, from a linked list, or from each other. Here the same calls go to both, each built on a plain list, and you see what each `take` gives back: first from the stack, then from the queue.',
  defaultInput: { calls: [['put', 4], ['put', 7], ['put', 2], ['take'], ['put', 9], ['take'], ['take']] },
  extraInputs: [{ calls: [['put', 5], ['take']] }, { calls: [['put', 1], ['put', 8], ['take'], ['take']] }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const calls = [['put', pool.pop()], ['put', pool.pop()]];
    let size = 2;
    while (calls.length < 7) {
      const put = size < 2 || (size < 4 && Math.random() < 0.4);
      calls.push(put ? ['put', pool.pop()] : ['take']);
      size += put ? 1 : -1;
    }
    return { calls };
  },
  expected({ calls }) {
    const [s, q, out] = [[], [], []];
    for (const [name, x] of calls) {
      if (name === 'put') { s.push(x); q.push(x); } else out.push([s.pop(), q.shift()]);
    }
    return out;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <queue>',
    '#include <stack>',
    'int main() {',
    '  for (int t = 0; t < 1000; ++t) {',
    '    vector<int> calls;',
    '    vector<pair<int, int>> want;',
    '    stack<int> s; queue<int> q;',
    '    for (int i = 0; i < 20; ++i) {',
    '      if (s.empty() || rand() % 2) { int x = 1 + rand() % 50; calls.push_back(x); s.push(x); q.push(x); }',
    '      else { calls.push_back(0); want.push_back({s.top(), q.front()}); s.pop(); q.pop(); }',
    '    }',
    '    if (compare(calls) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'What a stack does and how it is built are two questions. The next lessons build it in four ways, and from outside nobody can tell them apart.',
    uses: [
      { title: 'Stacks', detail: 'Undo in an editor, brackets that must close, calls inside of calls.' },
      { title: 'Queues', detail: 'Print jobs, people at a counter, walking through a graph level by level.' }
    ]
  },
  story: {
    title: 'Plates and people',
    text: 'Plates are stacked: the one put on last is taken first. People queue: whoever came first is served first. In both cases you only add and take away, never in the middle. With an array, the stack grows and shrinks at its end. The queue grows at the end and is taken from at the front, so a mark for the front moves along. With a linked list, you change one or two arrows instead. And with two stacks you can even build a queue, for turning a pile over reverses its order.'
  },
  guessFirst: {
    question: 'You put in $1$, $2$, $3$ and take once. What do you get?',
    choices: ['Stack: $3$, queue: $1$', 'Stack: $1$, queue: $3$', 'Both $3$'],
    correctIndex: 0,
    explanation: 'The stack gives the newest, the queue the oldest.'
  },
  onlyOneNote: 'This lesson compares the two. The lessons after it build each of them from arrays, linked lists and from one another.',
  approaches: [
    {
      id: 'side-by-side',
      name: 'Stack and queue side by side',
      wasteful: null,
      idea: 'Send each call to both. The stack takes from the end of its list. The queue moves a mark at the front.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <utility>',
        '#include <vector>',
        'using namespace std;',
        '',
        '// a call is x to put x in, or 0 to take a value out',
        'vector<pair<int, int>> compare(vector<int>& calls) {',
        '    vector<int> data;',
        '    int first = 0;',
        '    vector<pair<int, int>> answer;',
        '    vector<int> stack;',
        '    for (int x : calls) {',
        '        if (x != 0) {',
        '            stack.push_back(x);',
        '            data.push_back(x);',
        '        } else {',
        '            int a = stack.back();',
        '            stack.pop_back();',
        '            int b = data[first];',
        '            first++;',
        '            answer.push_back({a, b});',
        '        }',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do a stack and a queue have in common?',
          answer: 'You put values in and take them out, one at a time.',
          choices: [
            { text: 'Put in and take out', why: 'They differ only in which value comes out.', right: true },
            { text: 'You can read every place', why: 'Only one end is open for taking.' },
            { text: 'They keep the values sorted', why: 'Only the time of arrival counts.' }
          ],
          code: ['put values in; a take gives the newest (stack) or the oldest (queue)'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One call after the other, for both.',
          choices: [
            { text: 'One round per call', why: 'Each call is a put or a take.', right: true },
            { text: 'First all puts, then all takes', why: 'They come mixed, and the order matters.' },
            { text: 'One round per value', why: 'Takes are calls too.' }
          ],
          code: ['for each call:', '  put: add the value to both', '  take: get one value from each'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Where does a new value go?',
          answer: 'To the end, in both.',
          choices: [
            { text: 'To the end of both lists', why: 'Adding is the same. Only taking differs.', right: true },
            { text: 'To the front of the queue', why: 'Then it would be served before older ones.' },
            { text: 'Into the middle', why: 'Neither of them allows that.' }
          ],
          code: ['for each call:', '  put x: append x to both', '  take: the last one of the stack, the first one of the queue'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'The queue takes from the front. How, without moving all values?',
          answer: 'With a mark that says where the front is.',
          choices: [
            { text: 'A mark `first` that moves on', why: 'What lies before it does not count any more.', right: true },
            { text: 'Shift all values by one place', why: 'It works, but costs a step per value.' },
            { text: 'Turn the list around', why: 'That costs a step per value too.' }
          ],
          code: [...plan.slice(0, 4), '    put x: append x to stack and data', '    take: a from the end of stack, b from the front of data', '      append (a, b) to answer', plan[10]],
          added: [0, 1, 2, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'What are the two marks for taking?',
          answer: 'The end of the stack\'s list, and `first` in the queue\'s list.',
          choices: [
            { text: 'The stack shrinks at the end, the queue moves `first`', why: 'Both are a single step.', right: true },
            { text: 'Both shrink at the end', why: 'Then both would be stacks.' },
            { text: 'Both move `first`', why: 'Then both would be queues.' }
          ],
          code: plan,
          added: [4, 5, 6, 7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What if somebody takes from an empty one?',
          answer: 'That must be checked in real code. Here it never happens.',
          choices: [
            { text: 'A check is needed', why: 'The next lessons return $-1$ as a sign.', right: true },
            { text: 'It gives $0$ by itself', why: 'Reading past the end can give anything.' },
            { text: 'It waits for a value', why: 'A plain list does not wait.' }
          ],
          code: plan,
          added: [10]
        }
      ],
      generateSteps({ calls }) {
        const steps = [];
        const [stack, data, out] = [[], [], []];
        let [first, asks] = [0, 0];
        const push = (k, o, lit = {}) => steps.push({ items: [], trays: [tray('calls', calls.map(showCall), k >= 0 && k < calls.length ? [k] : []), tray('stack (top on the right)', stack, lit.s ?? []), tray('queue (front on the left)', data.slice(first), lit.q ?? []), tray('taken: stack, queue', out.map(([x, y]) => `${x}, ${y}`))], vars: { first }, ...o });
        push(-1, { say: 'Both are empty.', pseudoLine: [1, 2], cppLine: [6, 7, 8, 9] });
        calls.forEach(([name, x], k) => {
          if (name === 'put') {
            stack.push(x);
            data.push(x);
            push(k, { say: `put ${x}: it goes to the end of both.`, pseudoLine: [3, 4, 5], cppLine: [10, 11, 12, 13] }, { s: [stack.length - 1], q: [data.length - first - 1] });
            return;
          }
          const [a, b] = [stack.at(-1), data[first]];
          if (asks < 3) {
            asks++;
            push(k, { say: 'Next call: take.', pseudoLine: [3, 6], cppLine: [10, 14], ask: a === b ? ask('What do the stack and the queue give back?', [`Both ${a}`, 'There is only one value to take, or it is at both ends.', true], ['Nothing', 'There is a value inside.'], ['Two different values', 'Both ends hold the same one.']) : ask('What do the stack and the queue give back?', [`Stack: ${a}, queue: ${b}`, 'The newest and the oldest.', true], [`Stack: ${b}, queue: ${a}`, 'It is the other way round.'], [`Both ${a}`, 'The queue gives the oldest.']) });
          }
          stack.pop();
          first++;
          out.push([a, b]);
          push(k, { say: `The stack gives ${a}, the queue gives ${b}.`, pseudoLine: [7, 8, 9], cppLine: [15, 16, 17, 18, 19] });
        });
        push(calls.length, { say: 'All calls are done. The same calls, but two different orders.', pseudoLine: 10, cppLine: 22, result: out.map((p) => [...p]) });
        return steps;
      }
    }
  ],
  slips: [
    'Mixing up the two orders. A stack gives the newest first, a queue the oldest.',
    'Shifting the whole array for each take from a queue.',
    'Taking from an empty stack or queue without a check.'
  ],
  quiz: [
    {
      q: 'Which one is right for "the last page visited" in a browser?',
      choices: [
        { text: 'A stack', why: 'Going back needs the newest page first.', right: true },
        { text: 'A queue', why: 'It would lead to the oldest page.' },
        { text: 'Either', why: 'They give different pages.' }
      ]
    },
    {
      q: 'You put in $1, 2, 3$ and take all three. In which order does the queue give them?',
      choices: [
        { text: '$1, 2, 3$', why: 'Same order as they came.', right: true },
        { text: '$3, 2, 1$', why: 'That is the stack.' },
        { text: 'In any order', why: 'The order of arrival decides.' }
      ]
    },
    {
      q: 'A stack is built with a linked list instead of an array. What changes for whoever uses it?',
      choices: [
        { text: 'Nothing', why: 'The calls and their answers are the same.', right: true },
        { text: 'The order of the values', why: 'It is still a stack.' },
        { text: 'It can only hold numbers', why: 'What it holds has nothing to do with it.' }
      ]
    }
  ],
  cost: {
    time: '$O(1)$',
    timeExplain: 'Per call, for both.',
    space: '$O(n)$',
    spaceExplain: 'One place for each value put in.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/implementation-using-different-ds',
    blog: null
  }
};
