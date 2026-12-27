export default {
  slug: 'asteroid-collision',
  topic: 'stacks-queues',
  title: 'Asteroid Collision',
  summary: 'Asteroids fly in a row, all at the same speed. A number\'s size is the size of the asteroid, and its sign is the direction: plus flies right, minus flies left. When two meet, the smaller one is destroyed, and if they are equal, both are. Which ones are left?',
  defaultInput: { rocks: [5, 8, 3, -4, -8, 2, -1] },
  extraInputs: [{ rocks: [4] }, { rocks: [5, -5] }, { rocks: [-2, -1, 1, 2] }, { rocks: [2, 3, -9] }],
  makeInput() {
    return { rocks: Array.from({ length: 6 + Math.floor(Math.random() * 2) }, (_, i) => (1 + Math.floor(Math.random() * 9)) * (Math.random() < 0.25 + i * 0.08 ? -1 : 1)) };
  },
  expected({ rocks }) {
    // let one neighbouring pair collide at a time, until no two fly towards each other
    const a = [...rocks];
    for (;;) {
      const i = a.findIndex((x, k) => x > 0 && a[k + 1] < 0);
      if (i < 0) return a;
      const sum = a[i] + a[i + 1];
      a.splice(i, 2, ...(sum > 0 ? [a[i]] : sum < 0 ? [a[i + 1]] : []));
    }
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](vector<int> a) {',
    '    for (size_t i = 0; i + 1 < a.size(); ) {',
    '      if (a[i] > 0 && a[i + 1] < 0) {',
    '        int sum = a[i] + a[i + 1];',
    '        if (sum >= 0) a.erase(a.begin() + i + 1);',
    '        if (sum <= 0) a.erase(a.begin() + i);',
    '        i = 0;',
    '      } else ++i;',
    '    }',
    '    return a;',
    '  };',
    '  if (collide({2, -2}) != vector<int>{}) return 1;',
    '  if (collide({10, 20, -10}) != vector<int>{10, 20}) return 1;',
    '  if (collide({10, 2, -5}) != vector<int>{10}) return 1;',
    '  vector<vector<int>> fixed = {{}, {1}, {-1}, {-2, -1, 1, 2}, {1, 2, 3, -9}, {3, 3, -3, -3}, {5, -5, 5, -5}};',
    '  for (auto& a : fixed) if (collide(a) != ref(a)) return 1;',
    '  for (int t = 0; t < 500; ++t) {',
    '    vector<int> a(rand() % 15);',
    '    for (int& x : a) { x = 1 + rand() % 6; if (rand() % 2) x = -x; }',
    '    if (collide(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Whoever arrives now meets the one that arrived last. That is a stack, even if nobody says so.',
    uses: [
      { title: 'Undoing entries', detail: 'Each new entry may cancel the one before it, and then the next one too. Text editors and accounts work like this.' },
      { title: 'Simplifying terms', detail: 'Computer algebra cancels neighbouring terms, and new neighbours appear that may cancel as well.' }
    ]
  },
  story: {
    title: 'Only one kind of neighbours collides',
    text: 'Two asteroids meet only if the left one flies right and the right one flies left. So walk from left to right and keep those that are still there. One that flies right is safe for now. One that flies left runs into the last of those flying right. If it survives, it meets the next one, and so on, until it is destroyed or nobody is in its way.'
  },
  guessFirst: {
    question: 'The row is $[-3, 6]$. What is left?',
    choices: ['Only $6$', 'Both', 'Only $-3$'],
    correctIndex: 1,
    explanation: 'The left one flies left and the right one flies right. They move apart and never meet.'
  },
  onlyOneNote: 'You could also search the row for a pair that collides, take the loser out, and begin again. That is correct as well, but each collision can cost a whole walk.',
  approaches: [
    {
      id: 'stack',
      name: 'A stack of those still there',
      wasteful: null,
      idea: 'Keep the surviving asteroids on a stack. A new one that flies left fights the top as long as that one flies right. If it survives all fights, it joins the stack.',
      hasCallStack: false,
      pseudo: [
        'procedure collide(rocks):',
        '  stack = empty list',
        '  for each x in rocks:',
        '    alive = true',
        '    while alive and x < 0 and stack is not empty and stack[length of stack - 1] > 0:',
        '      top = stack[length of stack - 1]',
        '      if top <= -x:',
        '        stack.pop_back()',
        '      if top >= -x:',
        '        alive = false',
        '    if alive:',
        '      append x to stack',
        '  return stack'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> collide(vector<int> rocks) {',
        '    vector<int> stack;',
        '    for (int x : rocks) {',
        '        bool alive = true;',
        '        while (alive && x < 0 && !stack.empty() && stack.back() > 0) {',
        '            int top = stack.back();',
        '            if (top <= -x) {',
        '                stack.pop_back();',
        '            }',
        '            if (top >= -x) {',
        '                alive = false;',
        '            }',
        '        }',
        '        if (alive) {',
        '            stack.push_back(x);',
        '        }',
        '    }',
        '    return stack;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'An asteroid comes that flies left. Which of those before it does it meet first?',
          answer: 'The last one that is still there, if that one flies right.',
          choices: [
            { text: 'The last one that is still there', why: 'It is the nearest one to its left.', right: true },
            { text: 'The largest one', why: 'Size decides who wins, not who meets whom.' },
            { text: 'The very first one', why: 'All the others stand in between.' }
          ],
          code: ['go from left to right; each one flying left fights the last survivor'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'The one flying left wins its first fight. What then?',
          answer: 'It flies on and meets the next survivor. This goes on until it loses or nobody is in its way.',
          choices: [
            { text: 'It meets the next survivor', why: 'So the fights need a loop of their own.', right: true },
            { text: 'It stops where it is', why: 'Its direction does not change.' },
            { text: 'It becomes smaller by the size of the loser', why: 'The winner keeps its size.' }
          ],
          code: ['for each x in rocks:', '  while x fights the last survivor: settle the fight', '  if x is still there: it is the last survivor now'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The top is $5$ and $x$ is $-5$. Who is left?',
          answer: 'Neither. The top is taken off, and $x$ is not added.',
          choices: [
            { text: 'Neither of them', why: 'Equal sizes destroy each other.', right: true },
            { text: 'The $5$, since it was there first', why: 'Being first gives no advantage.' },
            { text: 'Both fly on', why: 'They fly towards each other, so they must meet.' }
          ],
          code: ['for each x in rocks:', '  while x fights the last survivor:', '    if the top is not larger: it is destroyed', '    if the top is not smaller: x is destroyed', '  if x is still there: append it'],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'After the fights you must know if $x$ joins the stack. How?',
          answer: 'With a variable `alive`, which turns false when $x$ loses or both are destroyed.',
          choices: [
            { text: 'With a variable `alive`', why: 'It also ends the loop as soon as $x$ is gone.', right: true },
            { text: 'By testing if the stack is empty', why: 'The stack can be empty or not in both cases.' },
            { text: '$x$ always joins', why: 'Then destroyed ones would come back.' }
          ],
          code: ['stack = empty list', 'for each x in rocks:', '  alive = true', '  while alive and x fights the top:', '    top = stack[length of stack - 1]', '    if the top is not larger: stack.pop_back()', '    if the top is not smaller: alive = false', '  if alive:', '    append x to stack', 'return stack'],
          added: [0, 2, 3, 4, 5, 6, 7, 8, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'When do $x$ and the top of the stack really meet?',
          answer: 'When the top flies right and $x$ flies left: top $> 0$ and $x < 0$.',
          choices: [
            { text: 'top $> 0$ and $x < 0$', why: 'The top is to the left of $x$, so only then do they fly towards each other.', right: true },
            { text: 'top $< 0$ and $x > 0$', why: 'Then they fly apart.' },
            { text: 'Whenever the signs differ', why: 'One of the two cases with different signs is flying apart.' }
          ],
          code: ['stack = empty list', 'for each x in rocks:', '  alive = true', '  while alive and x < 0 and stack is not empty and stack[length of stack - 1] > 0:', '    top = stack[length of stack - 1]', '    if top <= -x:', '      stack.pop_back()', '    if top >= -x:', '      alive = false', '  if alive:', '    append x to stack', 'return stack'],
          added: [3, 5, 6, 7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The top of the stack flies left, and so does $x$. What happens?',
          answer: 'No fight. Both have the same speed, so $x$ never catches up. It joins the stack.',
          choices: [
            { text: '$x$ joins the stack without a fight', why: 'Same direction and same speed: the distance stays.', right: true },
            { text: 'The larger one destroys the smaller one', why: 'They never meet.' },
            { text: '$x$ looks for one flying right further down', why: 'Below one that flies left, nobody flying right can be left. They would have fought.' }
          ],
          code: ['procedure collide(rocks):', '  stack = empty list', '  for each x in rocks:', '    alive = true', '    while alive and x < 0 and stack is not empty and stack[length of stack - 1] > 0:', '      top = stack[length of stack - 1]', '      if top <= -x:', '        stack.pop_back()', '      if top >= -x:', '        alive = false', '    if alive:', '      append x to stack', '  return stack'],
          added: [0]
        }
      ],
      generateSteps({ rocks }) {
        const arr = rocks.map((val, id) => ({ id, val }));
        const stack = [];
        const gone = new Set();
        const steps = [];
        let asks = 0;
        const push = (o) => steps.push({ items: arr.map((x) => ({ ...x })), special: Object.fromEntries([...gone].map((i) => [i, 'gone'])), trays: [{ label: 'still there, newest last', items: stack.map((x) => ({ id: `s${x.id}`, val: x.val })), active: stack.length ? [stack.length - 1] : [] }], ...o });
        push({ say: 'Plus flies right, minus flies left. Nobody has been looked at yet.', vars: { left: 0 }, pseudoLine: 1, cppLine: 4 });
        arr.forEach((x, i) => {
          let alive = true;
          let fights = 0;
          while (alive && x.val < 0 && stack.length && stack[stack.length - 1].val > 0) {
            const top = stack[stack.length - 1];
            const size = -x.val;
            fights++;
            if (asks < 3) {
              asks++;
              push({
                say: `${x.val} flies left and meets ${top.val}, which flies right.`,
                ask: { q: `${top.val} and ${x.val} meet. What is left?`, choices: [
                  { text: `Only ${top.val}`, why: top.val > size ? `${top.val} is larger than ${size}.` : top.val === size ? 'They are the same size.' : `${size} is larger than ${top.val}.`, right: top.val > size },
                  { text: `Only ${x.val}`, why: top.val < size ? `${size} is larger than ${top.val}. The sign is only the direction.` : top.val === size ? 'They are the same size.' : `${top.val} is larger than ${size}. The sign is only the direction.`, right: top.val < size },
                  { text: 'Neither of them', why: top.val === size ? 'Equal sizes destroy each other.' : 'That happens only with equal sizes.', right: top.val === size }
                ] },
                vars: { x: x.val, top: top.val }, pseudoLine: [4, 5], cppLine: [7, 8], active: [i, top.id]
              });
            }
            if (top.val <= size) { stack.pop(); gone.add(top.id); }
            if (top.val >= size) { alive = false; gone.add(i); }
            push({ say: top.val < size ? `${top.val} is destroyed. ${x.val} flies on.` : top.val === size ? 'They are the same size. Both are destroyed.' : `${x.val} is destroyed. ${top.val} stays.`, vars: { x: x.val, top: top.val }, pseudoLine: top.val < size ? [5, 6, 7, 8] : top.val === size ? [5, 6, 7, 8, 9] : [5, 6, 8, 9], cppLine: top.val < size ? [8, 9, 10, 12] : top.val === size ? [8, 9, 10, 12, 13] : [8, 9, 12, 13], active: [i] });
          }
          if (alive) {
            stack.push(x);
            push({ say: x.val > 0 ? `${x.val} flies right. It joins the stack.` : fights ? `Nobody is in the way of ${x.val} any more. It joins the stack.` : `${x.val} flies left, but nobody comes towards it. It joins the stack.`, vars: { x: x.val }, pseudoLine: [4, 10, 11], cppLine: [7, 16, 17], active: [i] });
          }
        });
        push({ say: stack.length ? `Left are ${stack.map((x) => x.val).join(', ')}.` : 'Nothing is left.', vars: { left: stack.length }, pseudoLine: 12, cppLine: 20, result: stack.map((x) => x.val) });
        return steps;
      }
    }
  ],
  slips: [
    'Letting a pair like $-3, 6$ collide. They fly apart.',
    'Settling only one fight and not going on with the next.',
    'Forgetting that equal sizes destroy both.'
  ],
  quiz: [
    {
      q: 'What is left of $[8, 3, -5]$?',
      choices: [
        { text: '$[8]$', why: '-5 destroys 3, and then loses against 8.', right: true },
        { text: '$[8, 3]$', why: '3 is smaller than 5, so it is destroyed.' },
        { text: '$[-5]$', why: '8 is larger than 5.' }
      ]
    },
    {
      q: 'What does the stack always look like, from bottom to top?',
      choices: [
        { text: 'First all that fly left, then all that fly right', why: 'One flying left cannot stay above one flying right. They would have fought.', right: true },
        { text: 'First all that fly right, then all that fly left', why: 'Those would fly towards each other.' },
        { text: 'Sorted by size', why: 'Those flying the same way can have any sizes.' }
      ]
    },
    {
      q: 'The row has $n$ asteroids. How many fights can there be at most?',
      choices: [
        { text: '$n - 1$', why: 'Each fight destroys at least one, and the last one has nobody left to fight.', right: true },
        { text: '$n^2$', why: 'Not everyone fights everyone. Losers are gone.' },
        { text: '$2n$', why: 'There are not enough asteroids for that.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each of the $n$ asteroids joins the stack at most once, and each fight destroys at least one.',
    space: '$O(n)$',
    spaceExplain: 'If nobody meets, all of them are on the stack.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/asteroid-collision',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/stacks-and-queues/asteroid-collision'
  }
};
