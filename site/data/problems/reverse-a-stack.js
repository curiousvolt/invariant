// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure putBelow(stack, x):',
  '  if stack is empty:',
  '    push x onto stack',
  '    return',
  '  top = pop from stack',
  '  putBelow(stack, x)',
  '  push top onto stack',
  'procedure turn(stack):',
  '  if stack is empty:',
  '    return',
  '  top = pop from stack',
  '  turn(stack)',
  '  putBelow(stack, top)'
];

export default {
  slug: 'reverse-a-stack',
  topic: 'recursion',
  title: 'Reverse a Stack',
  summary: 'Turn a stack upside down with recursion only. You may push, pop and ask whether it is empty, but use no loop and no second list. The stack is written from bottom to top.',
  defaultInput: { stack: [4, 1, 3, 2] },
  extraInputs: [{ stack: [] }, { stack: [5] }, { stack: [1, 2] }],
  makeInput() {
    const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
    return { stack: pool.slice(0, 3 + Math.floor(Math.random() * 2)) };
  },
  expected({ stack }) {
    return [...stack].reverse();
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 500; ++t) {',
    '    vector<int> a(rand() % 20);',
    '    for (int& x : a) x = rand() % 10;',
    '    vector<int> want(a.rbegin(), a.rend());',
    '    turn(a);',
    '    if (a != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You have only one stack and no other place to put things. Yet there is a hidden second stack: the waiting calls.',
    uses: [
      { title: 'Calls as memory', detail: 'Each waiting call can hold one item in its hand. That is often all the extra space you need.' },
      { title: 'One idea inside another', detail: 'A small recursion that does one job is used by a larger one.' }
    ]
  },
  story: {
    title: 'A pile of plates',
    text: 'Take the top plate off and hold it. Ask a friend to turn the smaller pile around. When the friend is done, your plate was on top before, so now it belongs at the very bottom. To get it there, a second job is needed: lift the pile plate by plate until nothing is left, put yours down, and put the lifted plates back in their old order.'
  },
  guessFirst: {
    question: 'The rest of the stack has already been turned. Where does the old top belong?',
    choices: ['On top again', 'At the bottom', 'In the middle'],
    correctIndex: 1,
    explanation: 'Turning upside down brings the top to the bottom.'
  },
  onlyOneNote: 'With a second list it would be easy: pop everything and push it in the order it came. The point here is to use only the waiting calls.',
  approaches: [
    {
      id: 'two-recursions',
      name: 'Two recursions',
      wasteful: null,
      idea: 'Take the top off, turn the rest, then put the old top at the bottom. Putting something at the bottom is a recursion of its own.',
      hasCallStack: true,
      pseudo: plan,
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'void putBelow(vector<int>& stack, int x) {',
        '    if (stack.empty()) {',
        '        stack.push_back(x);',
        '        return;',
        '    }',
        '    int top = stack.back();',
        '    stack.pop_back();',
        '    putBelow(stack, x);',
        '    stack.push_back(top);',
        '}',
        '',
        'void turn(vector<int>& stack) {',
        '    if (stack.empty()) {',
        '        return;',
        '    }',
        '    int top = stack.back();',
        '    stack.pop_back();',
        '    turn(stack);',
        '    putBelow(stack, top);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can a smaller stack help?',
          answer: 'Turn the stack without its top, then put the top at the bottom.',
          choices: [
            { text: 'Turn all but the top, then put the top below', why: 'The rest is the same task with one item less.', right: true },
            { text: 'Turn all but the bottom', why: 'You cannot reach the bottom without taking off everything.' },
            { text: 'Swap the top and the bottom', why: 'The items between them would keep their order.' }
          ],
          code: ['turn: take the top off, turn the rest, put the old top at the bottom'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'The same call on a stack with one item less.',
          choices: [
            { text: '`turn` calls itself with a smaller stack', why: 'It ends when nothing is left.', right: true },
            { text: 'A loop over all items', why: 'Loops are not allowed here, and a stack shows only its top.' },
            { text: '`turn` calls itself with the same stack', why: 'Then it would never end.' }
          ],
          code: ['turn(stack):', '  take the top off', '  turn(stack)', '  put the old top at the bottom'],
          added: [1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you put something at the bottom?',
          answer: 'Lift the top, put it below the rest, lay the top back.',
          choices: [
            { text: 'Lift one item, call again, lay the item back', why: 'When the stack is empty, the bottom is free.', right: true },
            { text: 'Push it, it sinks by itself', why: 'A pushed item stays on top.' },
            { text: 'Empty the stack into a second one', why: 'There is no second stack.' }
          ],
          code: ['putBelow(stack, x):', '  lift the top, putBelow(stack, x), lay the top back', 'turn(stack):', '  take the top off', '  turn(stack)', '  putBelow(stack, top)'],
          added: [0, 1, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Where are the lifted items while the stack is empty?',
          answer: 'In the variable `top` of each waiting call.',
          choices: [
            { text: 'Each waiting call holds one', why: 'So the calls are the hidden second stack.', right: true },
            { text: 'They are lost', why: 'Each call lays its item back later.' },
            { text: 'In a list outside', why: 'Such a list is not used.' }
          ],
          code: ['procedure putBelow(stack, x):', '  if stack is empty: put x down', ...plan.slice(4, 8), ...plan.slice(10)],
          added: [2, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does `putBelow` lay down `x`?',
          answer: 'When the stack is empty.',
          choices: [
            { text: 'When nothing is left on the stack', why: 'Then the next push lands at the bottom.', right: true },
            { text: 'When the top is smaller than `x`', why: 'Sizes do not matter when turning a stack. That would be sorting.' },
            { text: 'At once', why: 'Then it would lie on top.' }
          ],
          code: [...plan.slice(0, 8), ...plan.slice(10)],
          added: [1, 2, 3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What does `turn` do with an empty stack?',
          answer: 'Nothing. It is already turned.',
          choices: [
            { text: 'It returns at once', why: 'This is where the recursion ends.', right: true },
            { text: 'It pops the top', why: 'There is nothing to pop.' },
            { text: 'It puts a $0$ at the bottom', why: 'Nothing may be added.' }
          ],
          code: plan,
          added: [8, 9]
        }
      ],
      generateSteps({ stack: given }) {
        const steps = [];
        const stack = given.map((val, id) => ({ id, val }));
        const open = [];
        const held = [];
        let asks = 0;
        const push = (o) => steps.push({ items: [], trays: [{ label: 'stack (top on the right)', items: [...stack], active: [] }, { label: 'held by waiting calls', items: [...held], active: [] }], callStack: [...open], vars: {}, ...o });
        const low = (x) => {
          open.push(`putBelow(${x.val})`);
          if (!stack.length) {
            stack.push(x);
            push({ say: `The stack is empty. Put ${x.val} down. It is the lowest now.`, pseudoLine: [1, 2, 3], cppLine: [4, 5, 6] });
            open.pop();
            return;
          }
          const top = stack.at(-1);
          const o = { say: `${x.val} must go to the bottom, but ${top.val} is on top.`, pseudoLine: 1, cppLine: 4 };
          if (asks < 3) {
            asks++;
            push({ ...o, ask: ask(`${x.val} must go below ${stack.map((i) => i.val).join(', ')}. What now?`,
              [`Lift ${top.val} and try again`, 'The bottom is free only when the stack is empty.', true],
              [`Push ${x.val} now`, `Then it would lie on ${top.val}, not at the bottom.`],
              [`Throw ${top.val} away`, 'Nothing may be lost.']) });
          }
          stack.pop();
          held.push(top);
          push({ say: `Lift ${top.val} and hold it.`, pseudoLine: [4, 5], cppLine: [8, 9, 10] });
          low(x);
          held.pop();
          stack.push(top);
          push({ say: `Lay ${top.val} back on top.`, pseudoLine: 6, cppLine: 11 });
          open.pop();
        };
        const turn = () => {
          open.push(`turn(${stack.length} ${stack.length === 1 ? 'item' : 'items'})`);
          if (!stack.length) {
            push({ say: 'The stack is empty, so nothing is left to turn.', pseudoLine: [8, 9], cppLine: [15, 16] });
            open.pop();
            return;
          }
          const top = stack.pop();
          held.push(top);
          push({ say: `Take ${top.val} off and hold it. Turn the rest first.`, pseudoLine: [10, 11], cppLine: [18, 19, 20] });
          turn();
          held.pop();
          push({ say: `The rest is turned${stack.length ? '' : ' (it is empty)'}. Now ${top.val} goes to the bottom.`, pseudoLine: 12, cppLine: 21 });
          low(top);
          open.pop();
        };
        if (given.length < 2) push({ say: given.length ? 'There is one item.' : 'The stack is empty.', pseudoLine: 7, cppLine: 14, ask: ask('What will the turned stack look like?', ['The same', 'With fewer than two items, both directions are alike.', true], ['It has one item more', 'Nothing is added.'], ['It has one item less', 'Nothing is lost.']) });
        turn();
        const result = stack.map((i) => i.val);
        push({ say: result.length ? `Done. From bottom to top: ${result.join(', ')}.` : 'Done. The stack is still empty.', pseudoLine: 7, cppLine: 14, result });
        return steps;
      }
    }
  ],
  slips: [
    'Pushing the old top right after turning the rest. Then it lies on top again.',
    'Forgetting to lay the lifted item back in `putBelow`.',
    'Missing the end for an empty stack.'
  ],
  quiz: [
    {
      q: 'The stack is `1 2 3` with the top on the right. In which order does `turn` take items off before it puts any down?',
      choices: [
        { text: '$3, 2, 1$', why: 'All calls first go down to the empty stack.', right: true },
        { text: '$1, 2, 3$', why: 'Only the top can be taken.' },
        { text: '$3$ only', why: 'The rest has to be turned first, so more is taken off.' }
      ]
    },
    {
      q: 'What does `putBelow` do to a stack with $k$ items?',
      choices: [
        { text: 'It lifts all $k$ and lays them back', why: 'Only then is the bottom free.', right: true },
        { text: 'It moves one item only', why: 'The bottom is covered by all of them.' },
        { text: 'It turns them around', why: 'They come back in their old order.' }
      ]
    },
    {
      q: 'Why does this take about $n^2 / 2$ moves?',
      choices: [
        { text: 'Each item is put below all that are there already', why: '$0 + 1 + \\dots + (n - 1)$ items are lifted.', right: true },
        { text: '`turn` calls itself twice', why: 'It calls itself once.' },
        { text: 'Each item is compared with each other', why: 'Nothing is compared.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^2)$',
    timeExplain: 'For each of the $n$ items, all items already in place are lifted once.',
    space: '$O(n)$',
    spaceExplain: 'The waiting calls hold the items.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/reverse-a-stack',
    blog: null
  }
};
