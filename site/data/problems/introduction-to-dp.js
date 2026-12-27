// The calls made for k: one for k - 1 and one for k - 2.
const calls = (k, id = 'c') => ({ k, id, kids: k <= 1 ? [] : [calls(k - 1, `${id}L`), calls(k - 2, `${id}R`)] });
const flat = (t) => [t, ...t.kids.flatMap(flat)];
const drawCalls = (nodes, tags, extra) => ({
  layout: 'tree',
  directed: false,
  nodes: nodes.map((t) => ({ id: t.id, val: t.k, ...(tags[t.id] === undefined ? {} : { tag: String(tags[t.id]) }) })),
  edges: nodes.filter((t) => t.id !== 'c').map((t) => ({ from: t.id.slice(0, -1), to: t.id, side: t.id.at(-1) })),
  ...extra
});
// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
export default {
  slug: 'introduction-to-dp',
  topic: 'dp',
  title: 'Introduction to DP',
  summary: 'Dynamic programming, DP for short, means: solve each smaller question once, keep the answer, and build larger answers from it. Learn it with the Fibonacci numbers: $f(0) = 0$, $f(1) = 1$, and every later one is the sum of the two before it. Find $f(n)$.',
  defaultInput: { n: 5 },
  extraInputs: [{ n: 0 }, { n: 1 }, { n: 2 }, { n: 3 }, { n: 4 }],
  makeInput() {
    return { n: 3 + Math.floor(Math.random() * 3) };
  },
  expected({ n }) {
    // a formula that uses no smaller Fibonacci numbers
    const root = Math.sqrt(5);
    return Math.round(((1 + root) / 2) ** n / root);
  },
  cppTest: [
    '#include <vector>',
    'int main() {',
    '  std::vector<long long> want = {0, 1};',
    '  while (want.size() <= 24) want.push_back(want[want.size() - 1] + want[want.size() - 2]);',
    '  if (fib(10) != 55 || fib(20) != 6765) return 1;',
    '  for (int n = 0; n <= 24; ++n) if (fib(n) != want[n]) return 1;',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'DP is not a trick. It is good housekeeping: never work out the same thing twice.',
    uses: [
      { title: 'Comparing texts', detail: 'Tools that show the difference between two versions of a file build the answer from the answers for shorter pieces.' },
      { title: 'Planning', detail: 'The best plan for ten days is built from the best plans for nine, eight and seven days.' }
    ]
  },
  story: {
    title: 'Three questions for every DP task',
    text: 'First: which smaller questions would help me? Here, $f(n - 1)$ and $f(n - 2)$. Second: how do I put their answers together? Here, by adding. Third: which questions are so small that I know the answer at once? Here, $f(0)$ and $f(1)$. With these three answers you can write a recursive function. DP then adds one thing: a table, so that no question is worked out twice.'
  },
  guessFirst: {
    question: 'You write $f(n)$ as a function that calls $f(n - 1)$ and $f(n - 2)$, with nothing else. How many calls does $f(40)$ need, about?',
    choices: ['$40$', '$1{,}600$', '$330$ million'],
    correctIndex: 2,
    explanation: 'The same small questions are asked again and again. With a table, about $80$ calls are enough. That is the whole gain of DP.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'plain-recursion',
      name: 'Plain recursion',
      wasteful: null,
      idea: 'Write the rule down as it is: the answer for $n$ is the sum of the answers for $n - 1$ and $n - 2$.',
      hasCallStack: true,
      pseudo: [
        'procedure fib(n):',
        '  if n <= 1:',
        '    return n',
        '  return fib(n - 1) + fib(n - 2)'
      ],
      cpp: [
        'long long fib(int n) {',
        '    if (n <= 1) {',
        '        return n;',
        '    }',
        '    return fib(n - 1) + fib(n - 2);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You want $f(5)$. Whom could you ask, so that you only have to add?',
          answer: 'One helper who knows $f(4)$ and one who knows $f(3)$.',
          choices: [
            { text: 'One who knows $f(4)$ and one who knows $f(3)$', why: 'Each number is the sum of the two before it.', right: true },
            { text: 'One who knows $f(5)$', why: 'That is the question itself.' },
            { text: 'Two who both know $f(4)$', why: 'The sum needs $f(4)$ and $f(3)$, not $f(4)$ twice.' }
          ],
          code: ['the answer for n is the sum of the two before it'],
          added: [0]
        },
        {
          label: '2. What repeats (recursive calls)',
          question: 'How does the helper for $f(4)$ find the answer?',
          answer: 'In the same way: by asking for $f(3)$ and $f(2)$.',
          choices: [
            { text: 'By asking for $f(3)$ and $f(2)$', why: 'The rule is the same for every number.', right: true },
            { text: 'By asking for $f(5)$', why: 'You are waiting for that helper. Nobody would ever answer.' },
            { text: 'By guessing', why: 'The rule gives the exact answer.' }
          ],
          code: ['procedure fib(n):', '  ask fib for n - 1 and for n - 2'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The two helpers say $3$ and $2$. What do you return?',
          answer: 'Their sum, $5$.',
          choices: [
            { text: '$5$', why: '$3 + 2$.', right: true },
            { text: '$3$, the larger one', why: 'The rule adds. It does not compare.' },
            { text: '$6$', why: 'Nothing is added for yourself. This is not counting.' }
          ],
          code: ['procedure fib(n):', '  return fib(n - 1) + fib(n - 2)'],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does this version remember of the answers it has found?',
          answer: 'Nothing. As soon as a sum is returned, it is forgotten.',
          choices: [
            { text: 'Nothing', why: 'If the same question comes again, it is worked out again. This is the waste.', right: true },
            { text: 'All answers so far', why: 'There is no place where they would be kept.' },
            { text: 'The last two answers', why: 'Each call has only its own `n`.' }
          ],
          code: ['procedure fib(n):', '  stop if n is small enough', '  return fib(n - 1) + fib(n - 2)'],
          added: [1]
        },
        {
          label: '5. The decision (base case)',
          question: 'When do the calls stop?',
          answer: 'At $f(1) = 1$ and $f(0) = 0$. Both are known, and both are equal to $n$.',
          choices: [
            { text: 'At $n = 1$ and $n = 0$', why: 'Two calls go down, so two known values are needed.', right: true },
            { text: 'Only at $n = 0$', why: '$f(1)$ would then ask for $f(-1)$, and so on without end.' },
            { text: 'When the sum gets too large', why: 'The calls go down to small numbers. They end there.' }
          ],
          code: ['procedure fib(n):', '  if n <= 1:', '    return n', '  return fib(n - 1) + fib(n - 2)'],
          added: [1, 2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What is right and what is bad about this code for $n = 50$?',
          answer: 'The result would be right, but there are billions of calls.',
          choices: [
            { text: 'Right, but far too slow', why: 'Each larger $n$ makes about $1.6$ times as many calls.', right: true },
            { text: 'Fast, but wrong', why: 'The rule is exact.' },
            { text: 'It runs out of room for its calls', why: 'At most $50$ calls are open at the same time.' }
          ],
          code: ['procedure fib(n):', '  if n <= 1:', '    return n', '  return fib(n - 1) + fib(n - 2)'],
          added: [0]
        }
      ],
      generateSteps({ n }) {
        const root = calls(n);
        const all = flat(root);
        const tags = {};
        const steps = [];
        const open = [];
        const times = {};
        let made = 0;
        let asks = 0;
        const push = (o, t) => steps.push({ items: [], graph: drawCalls(all, tags, { active: [t.id], done: Object.keys(tags).filter((id) => id !== t.id) }), callStack: open.map((k) => `fib(${k})`), vars: { calls: made }, ...o });
        const visit = (t) => {
          open.push(t.k);
          made++;
          times[t.k] = (times[t.k] || 0) + 1;
          if (t.k > 1 && times[t.k] === 2 && asks < 3) {
            asks++;
            push({
              say: `fib(${t.k}) is called for the second time.`,
              ask: { q: `fib(${t.k}) has been worked out before. What does this code do now?`, choices: [
                { text: 'It works everything out again', why: 'The code has no memory of earlier answers.', right: true },
                { text: 'It looks the answer up', why: 'Where? Nothing has been written down.' },
                { text: 'It leaves this call out', why: 'The sum needs this answer.' }
              ] },
              pseudoLine: 0, cppLine: 0
            }, t);
          }
          let value;
          if (t.k <= 1) value = t.k;
          else {
            push({ say: `fib(${t.k}) needs fib(${t.k - 1}) and fib(${t.k - 2}).`, pseudoLine: [1, 3], cppLine: [1, 4] }, t);
            value = visit(t.kids[0]) + visit(t.kids[1]);
          }
          tags[t.id] = value;
          if (t !== root) push({ say: t.k <= 1 ? `fib(${t.k}) is ${value}. That is known.` : `Both answers are there: fib(${t.k}) = ${value}.`, pseudoLine: t.k <= 1 ? [1, 2] : 3, cppLine: t.k <= 1 ? [1, 2] : 4 }, t);
          open.pop();
          return value;
        };
        const answer = visit(root);
        push({ say: `f(${n}) = ${answer}, after ${made} call${made === 1 ? '' : 's'}.`, pseudoLine: n <= 1 ? [1, 2] : 3, cppLine: n <= 1 ? [1, 2] : 4, result: answer }, root);
        return steps;
      }
    },
    {
      id: 'memo',
      name: 'Recursion with a memory',
      wasteful: 'Plain recursion asks the same small questions over and over. For $n = 5$ it works out $f(2)$ three times.',
      idea: 'Keep a table `known`. Before working something out, look whether the answer is there. After working it out, write it down. This is called memoization, from "memo", a note.',
      hasCallStack: true,
      pseudo: [
        'procedure solve(n, known):',
        '  if n <= 1:',
        '    return n',
        '  if known[n] == -1:',
        '    known[n] = solve(n - 1, known) + solve(n - 2, known)',
        '  return known[n]',
        'procedure fib(n):',
        '  known = array of size n + 1 filled with -1',
        '  return solve(n, known)'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'long long solve(int n, vector<long long>& known) {',
        '    if (n <= 1) {',
        '        return n;',
        '    }',
        '    if (known[n] == -1) {',
        '        known[n] = solve(n - 1, known) + solve(n - 2, known);',
        '    }',
        '    return known[n];',
        '}',
        '',
        'long long fib(int n) {',
        '    vector<long long> known(n + 1, -1);',
        '    return solve(n, known);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'People keep asking you what $17 \\cdot 23$ is. What do you do after the first time?',
          answer: 'Write the result on a note, and read it off from then on.',
          choices: [
            { text: 'Write it down and read it off later', why: 'Reading a note is quicker than working it out.', right: true },
            { text: 'Work it out faster each time', why: 'It would still be the same work every time.' },
            { text: 'Refuse to answer again', why: 'The answer is needed.' }
          ],
          code: ['like before, but keep a note of every answer'],
          added: [0]
        },
        {
          label: '2. What repeats (recursive calls)',
          question: 'Do the calls change, compared with plain recursion?',
          answer: 'The rule is the same. Only repeated questions are answered from the notes.',
          choices: [
            { text: 'The rule stays the same', why: 'You can turn any such recursion into this form.', right: true },
            { text: 'A new rule is needed', why: 'The notes only save work.' },
            { text: 'There are no calls any more', why: 'Each question is still asked by a call the first time.' }
          ],
          code: ['procedure solve(n, known):', '  if the answer for n is not noted yet:', '    work it out with solve for n - 1 and n - 2'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You have just worked out $f(3)$. What comes before the return?',
          answer: 'Write it into the table.',
          choices: [
            { text: 'Write it into `known[3]`', why: 'Without this line, the table would stay empty and help nobody.', right: true },
            { text: 'Delete the notes for $f(2)$ and $f(1)$', why: 'Someone may ask for them again.' },
            { text: 'Work it out once more to be sure', why: 'The same rule gives the same answer.' }
          ],
          code: ['procedure solve(n, known):', '  if the answer for n is not noted yet:', '    known[n] = solve(n - 1, known) + solve(n - 2, known)', '  return known[n]'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you put into the table at the start, so that you can tell "not worked out yet"?',
          answer: '$-1$. No Fibonacci number is negative.',
          choices: [
            { text: '$-1$', why: 'It can never be a real answer, so there is no mix-up.', right: true },
            { text: '$1$', why: '$1$ is a real answer, for example for $f(2)$.' },
            { text: 'Nothing at all', why: 'In C++ a list has some value in every place. It must be one you can recognise.' }
          ],
          code: ['procedure solve(n, known):', '  if known[n] == -1:', '    known[n] = solve(n - 1, known) + solve(n - 2, known)', '  return known[n]', 'procedure fib(n):', '  known = array of size n + 1 filled with -1', '  return solve(n, known)'],
          added: [1, 4, 5, 6]
        },
        {
          label: '5. The decision (base case)',
          question: 'A call finds `known[4] = 3`. What does it do?',
          answer: 'It returns $3$ at once and makes no further calls.',
          choices: [
            { text: 'Return $3$ at once', why: 'That cuts off everything that would lie below.', right: true },
            { text: 'Work it out and compare', why: 'Then the note would save nothing.' },
            { text: 'Add $3$ to the total', why: 'There is no total. The caller adds.' }
          ],
          code: ['procedure solve(n, known):', '  if n <= 1:', '    return n', '  if known[n] == -1:', '    known[n] = solve(n - 1, known) + solve(n - 2, known)', '  return known[n]', 'procedure fib(n):', '  known = array of size n + 1 filled with -1', '  return solve(n, known)'],
          added: [1, 2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why does the table have $n + 1$ places and not $n$?',
          answer: 'The questions go from $0$ to $n$. That is $n + 1$ of them.',
          choices: [
            { text: 'The questions are $0, 1, \\dots, n$', why: 'The place `known[n]` must exist.', right: true },
            { text: 'One place is spare, just to be safe', why: 'It is really used: for the answer itself.' },
            { text: 'The first place holds the length', why: 'It belongs to question $0$.' }
          ],
          code: ['procedure solve(n, known):', '  if n <= 1:', '    return n', '  if known[n] == -1:', '    known[n] = solve(n - 1, known) + solve(n - 2, known)', '  return known[n]', 'procedure fib(n):', '  known = array of size n + 1 filled with -1', '  return solve(n, known)'],
          added: [0]
        }
      ],
      generateSteps({ n }) {
        const nodes = [];
        const tags = {};
        const known = Array(n + 1).fill(-1);
        const steps = [];
        const open = [];
        let made = 0;
        let asks = 0;
        // draw only the calls that this version really makes
        const plan = (k, id, seen) => {
          nodes.push({ k, id });
          if (k <= 1 || seen.has(k)) return;
          plan(k - 1, `${id}L`, seen);
          plan(k - 2, `${id}R`, seen);
          seen.add(k);
        };
        plan(n, 'c', new Set());
        const push = (o, id) => steps.push({ items: [], graph: drawCalls(nodes, tags, { active: [id], done: Object.keys(tags).filter((x) => x !== id) }), trays: [{ label: 'known (place 0 to n)', items: known.map((v, i) => ({ id: `k${i}`, val: v })), active: [] }], callStack: open.map((k) => `solve(${k})`), vars: { calls: made }, ...o });
        push({ say: 'The table is empty: -1 stands for "not worked out yet".', pseudoLine: [7, 8], cppLine: [14, 15] }, 'c');
        const visit = (k, id) => {
          open.push(k);
          made++;
          let value;
          if (k <= 1) {
            value = k;
            tags[id] = value;
            if (id !== 'c') push({ say: `solve(${k}) is ${value}. That is known without the table.`, pseudoLine: [1, 2], cppLine: [4, 5] }, id);
          } else if (known[k] !== -1) {
            if (asks < 3) {
              asks++;
              push({
                say: `solve(${k}) is called again.`,
                ask: { q: `known[${k}] holds ${known[k]}. What does solve(${k}) do?`, choices: [
                  { text: `It returns ${known[k]} at once`, why: 'The answer is noted, so nothing has to be worked out.', right: true },
                  { text: `It calls solve(${k - 1}) and solve(${k - 2})`, why: 'That happens only while the table says -1.' },
                  { text: 'It returns -1', why: 'The table holds a real answer by now.' }
                ] },
                pseudoLine: 3, cppLine: 7
              }, id);
            }
            value = known[k];
            tags[id] = value;
            push({ say: `known[${k}] is ${value}. Return it at once.`, pseudoLine: [3, 5], cppLine: [7, 10] }, id);
          } else {
            push({ say: `known[${k}] is -1, so work it out: ask for ${k - 1} and ${k - 2}.`, pseudoLine: [3, 4], cppLine: [7, 8] }, id);
            value = visit(k - 1, `${id}L`) + visit(k - 2, `${id}R`);
            known[k] = value;
            tags[id] = value;
            if (id !== 'c') push({ say: `f(${k}) = ${value}. Write it into the table.`, pseudoLine: [4, 5], cppLine: [8, 10] }, id);
          }
          open.pop();
          return value;
        };
        const answer = visit(n, 'c');
        push({ say: `f(${n}) = ${answer}, after only ${made} call${made === 1 ? '' : 's'}.`, pseudoLine: 8, cppLine: 15, result: answer }, 'c');
        return steps;
      }
    },
    {
      id: 'table',
      name: 'Fill a table from small to large',
      wasteful: 'The calls first go all the way down, and only then the answers come up. If you know that you will need all small answers anyway, you can begin with them.',
      idea: 'Write down $f(0)$ and $f(1)$. Then fill in $f(2), f(3), \\dots$ in this order. Each one needs only two places that are filled already.',
      hasCallStack: false,
      pseudo: [
        'procedure fib(n):',
        '  if n <= 1:',
        '    return n',
        '  f = array of size n + 1 filled with 0',
        '  f[1] = 1',
        '  for i from 2 to n:',
        '    f[i] = f[i - 1] + f[i - 2]',
        '  return f[n]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'long long fib(int n) {',
        '    if (n <= 1) {',
        '        return n;',
        '    }',
        '    vector<long long> f(n + 1, 0);',
        '    f[1] = 1;',
        '    for (int i = 2; i <= n; ++i) {',
        '        f[i] = f[i - 1] + f[i - 2];',
        '    }',
        '    return f[n];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You know from the start that all small answers will be needed. In which order do you find them?',
          answer: 'From small to large, so that everything needed is there already.',
          choices: [
            { text: 'From small to large', why: 'Each answer needs only smaller ones.', right: true },
            { text: 'From large to small', why: 'The large ones need the small ones first.' },
            { text: 'In any order', why: 'You may meet a place whose parts are still missing.' }
          ],
          code: ['find all answers, from the smallest question to the largest'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What takes the place of the recursive calls?',
          answer: 'A plain loop over the places of the table.',
          choices: [
            { text: 'A loop over the places of the table', why: 'One turn for each question.', right: true },
            { text: 'Two loops, one for each part of the sum', why: 'Both parts are looked up in the same turn.' },
            { text: 'Still calls, but fewer', why: 'There are no calls left at all.' }
          ],
          code: ['for each place i, from small to large:', '  fill it from the places before'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The table begins $0, 1, 1, 2, 3$. What comes next?',
          answer: '$2 + 3 = 5$.',
          choices: [
            { text: '$5$', why: 'The sum of the last two places.', right: true },
            { text: '$4$', why: 'The numbers do not go up by one each time.' },
            { text: '$7$', why: 'Only the last two are added, not all of them.' }
          ],
          code: ['for each place i, from small to large:', '  f[i] = f[i - 1] + f[i - 2]'],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which places must be filled before the loop?',
          answer: '$f[0]$ and $f[1]$. The rule does not work for them.',
          choices: [
            { text: '$f[0]$ and $f[1]$', why: 'They have no two places before them.', right: true },
            { text: 'Only $f[0]$', why: '$f[1]$ would need a place $-1$.' },
            { text: 'None', why: 'Then every sum would be $0 + 0$.' }
          ],
          code: ['f = array of size n + 1 filled with 0', 'f[1] = 1', 'for each place i after that:', '  f[i] = f[i - 1] + f[i - 2]', 'return f[n]'],
          added: [0, 1, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'Where does the loop begin and end?',
          answer: 'From $2$, the first place that is not known, to $n$ itself.',
          choices: [
            { text: 'From $2$ to $n$', why: 'The answer stands in place $n$, so that place must be filled too.', right: true },
            { text: 'From $0$ to $n$', why: 'For $0$ and $1$ the rule reads places that do not exist.' },
            { text: 'From $2$ to $n - 1$', why: 'Then $f[n]$ would still be $0$.' }
          ],
          code: ['f = array of size n + 1 filled with 0', 'f[1] = 1', 'for i from 2 to n:', '  f[i] = f[i - 1] + f[i - 2]', 'return f[n]'],
          added: [2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What would go wrong for $n = 0$ without the first test?',
          answer: 'The table would have one place, and `f[1] = 1` would write past its end.',
          choices: [
            { text: '`f[1] = 1` would write past the end', why: 'The table has only the place $0$.', right: true },
            { text: 'The loop would never end', why: 'It would simply not run.' },
            { text: 'Nothing would go wrong', why: 'Writing outside a list is an error in C++, even if you do not see it at once.' }
          ],
          code: ['procedure fib(n):', '  if n <= 1:', '    return n', '  f = array of size n + 1 filled with 0', '  f[1] = 1', '  for i from 2 to n:', '    f[i] = f[i - 1] + f[i - 2]', '  return f[n]'],
          added: [0, 1, 2]
        }
      ],
      generateSteps({ n }) {
        const steps = [];
        if (n <= 1) {
          steps.push({ items: [{ id: 'f0', val: n }], say: `f(${n}) = ${n}. That is known.`, vars: { n }, pseudoLine: [1, 2], cppLine: [4, 5], result: n });
          return steps;
        }
        const f = Array(n + 1).fill(0);
        f[1] = 1;
        let filled = 1;
        const push = (o) => steps.push({ items: f.map((val, i) => ({ id: `f${i}`, val: i <= filled ? val : '·' })), ...o });
        push({ say: 'The first two are known: f(0) = 0 and f(1) = 1.', vars: { n }, pseudoLine: [3, 4], cppLine: [7, 8], active: [0, 1] });
        let asks = 0;
        for (let i = 2; i <= n; i++) {
          const right = f[i - 1] + f[i - 2];
          if (i >= 3 && asks < 2) {
            asks++;
            push({
              say: `Now place ${i}.`,
              ask: { q: `f[${i - 2}] is ${f[i - 2]} and f[${i - 1}] is ${f[i - 1]}. What goes into f[${i}]?`, choices: [
                { text: `${right}`, why: `${f[i - 1]} + ${f[i - 2]}.`, right: true },
                ...others(right, [[f[i - 1] + 1, 'The numbers do not simply go up by one.'], [2 * f[i - 1], 'Add the two places before, not the last one twice.'], [f[i - 1], 'Both places before have to be added.'], [right + 2, 'Add the two places before and nothing else.']])
              ] },
              vars: { n, i }, pseudoLine: [5, 6], cppLine: [9, 10], active: [i - 2, i - 1], pointers: { i }
            });
          }
          f[i] = right;
          filled = i;
          push({ say: `f[${i}] = ${f[i - 1]} + ${f[i - 2]} = ${right}.`, vars: { n, i }, pseudoLine: [5, 6], cppLine: [9, 10], active: [i - 2, i - 1], found: [i], pointers: { i } });
        }
        push({ say: `The answer stands in the last place: ${f[n]}.`, vars: { n }, pseudoLine: 7, cppLine: 12, found: [n], result: f[n] });
        return steps;
      }
    }
  ],
  slips: [
    'Looking into the table but never writing into it. Then nothing is saved.',
    'Filling the table in an order in which some parts are still missing.',
    'Making the table one place too short.'
  ],
  quiz: [
    {
      q: 'Which tasks gain from DP?',
      choices: [
        { text: 'Those in which the same smaller question comes up again', why: 'Only then does a note save work.', right: true },
        { text: 'All tasks with recursion', why: 'If no question comes twice, as in walking through a tree, notes are useless.' },
        { text: 'All tasks with a list', why: 'A list alone says nothing about repeated questions.' }
      ]
    },
    {
      q: 'Memory or table: what is the difference in the result?',
      choices: [
        { text: 'There is none', why: 'Both use the same rule. One starts at the top, the other at the bottom.', right: true },
        { text: 'The table is more exact', why: 'Both give exact answers.' },
        { text: 'The memory finds more answers', why: 'It finds at most as many: only those that are asked for.' }
      ]
    },
    {
      q: 'Each place needs only the two before it. How much of the table do you really need at any time?',
      choices: [
        { text: 'Two numbers', why: 'So the table can be replaced by two variables. The next lesson does that.', right: true },
        { text: 'All of it', why: 'Older places are never read again.' },
        { text: 'Half of it', why: 'It does not depend on $n$ at all.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'With a table, each of the $n$ places is worked out once. Plain recursion takes about $1.6^n$ calls.',
    space: '$O(n)$',
    spaceExplain: 'The table has $n + 1$ places.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/introduction-to-dp',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/dynamic-programming-memoization-tabulation'
  }
};
