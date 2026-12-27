// One labelled row under the stage.
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// A table: plain values in, tiles with fixed ids out.
const cells = (rows, active = [], done = []) => ({ rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active, done });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

// The reached numbers on top, their steps below.
const reached = (seen, count, hot) => cells([['number', ...seen], ['steps', ...seen.map((x) => count[x])]], hot.map((x) => [0, seen.indexOf(x) + 1]));

export default {
  slug: 'minimum-multiplications-to-reach-end',
  topic: 'graphs',
  title: 'Minimum multiplications to reach end',
  summary: 'You have a start number, a goal and a list of factors. In each step you multiply your number by one of the factors and keep only the rest after dividing by $M$. What is the smallest number of steps to the goal? If it cannot be reached, the answer is $-1$. (The usual version has $M = 100000$. Here $M$ is given.)',
  defaultInput: { start: 3, goal: 30, factors: [2, 5, 7], M: 100 },
  extraInputs: [{ start: 7, goal: 7, factors: [2], M: 100 }, { start: 2, goal: 5, factors: [2, 4], M: 10 }, { start: 3, goal: 1, factors: [3], M: 10 }],
  makeInput() {
    const M = 20;
    const factors = [2 + Math.floor(Math.random() * 4), 6 + Math.floor(Math.random() * 6)];
    let goal = 1 + Math.floor(Math.random() * 6);
    const start = goal;
    const way = 1 + Math.floor(Math.random() * 4);
    for (let k = 0; k < way; k++) goal = (goal * factors[Math.floor(Math.random() * 2)]) % M;
    return { start, goal, factors, M };
  },
  expected({ start, goal, factors, M }) {
    let ring = new Set([start]);
    for (let k = 0; k <= M; k++) {
      if (ring.has(goal)) return k;
      ring = new Set([...ring].flatMap((x) => factors.map((f) => (x * f) % M)));
    }
    return -1;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  if (fewest(3, 30, {2, 5, 7}, 100000) != 2) return 1;',
    '  if (fewest(7, 66175, {3, 4, 65}, 100000) != 4) return 1;',
    '  for (int t = 0; t < 500; ++t) {',
    '    int M = 5 + rand() % 60, s = rand() % M, g = rand() % M;',
    '    vector<int> f(1 + rand() % 3);',
    '    for (int& x : f) x = 1 + rand() % 30;',
    '    set<int> ring = {s};',
    '    int want = -1;',
    '    for (int k = 0; k <= M && want < 0; ++k) {',
    '      if (ring.count(g)) want = k;',
    '      set<int> next;',
    '      for (int x : ring) for (int y : f) next.insert(x * y % M);',
    '      ring = next;',
    '    }',
    '    if (fewest(s, g, f, M) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'There is no map here, no nodes and no edges. And yet this is the search for a shortest way.',
    uses: [
      { title: 'Locks with wheels', detail: 'Each setting is a place, and each turn leads to another one. Fewest turns is a shortest way.' },
      { title: 'Puzzles', detail: 'The position of the pieces is a node, a move is an edge.' }
    ]
  },
  story: {
    title: 'The numbers are the places',
    text: 'Only the numbers $0$ to $M - 1$ can appear, because you always keep the rest. Think of each as a place on a map. From a number, one road leads to each product with a factor. Every road costs one step. So look at all numbers you reach with one step, then with two, and so on, until the goal appears.'
  },
  guessFirst: {
    question: 'At most how many different numbers can appear when you always keep the rest after dividing by $100$?',
    choices: ['As many as there are steps', '$100$', 'There is no limit'],
    correctIndex: 1,
    explanation: 'The rest is always between $0$ and $99$. So the search must end.'
  },
  onlyOneNote: 'Trying all sequences of factors would also find the answer, but there are too many. Going out ring by ring is the one good way.',
  approaches: [
    {
      id: 'rings-of-numbers',
      name: 'Reach new numbers ring by ring',
      wasteful: null,
      idea: 'Keep the reached numbers in a line, in the order you found them. For each, try every factor. A number that is new gets one step more.',
      hasCallStack: false,
      pseudo: [
        'procedure fewest(start, goal, factors, M):',
        '  steps = array of size M filled with -1',
        '  steps[start] = 0',
        '  line = [start]',
        '  head = 0',
        '  while head < length of line:',
        '    x = line[head]',
        '    head = head + 1',
        '    if x == goal:',
        '      return steps[x]',
        '    for each f in factors:',
        '      y = (x * f) mod M',
        '      if steps[y] == -1:',
        '        steps[y] = steps[x] + 1',
        '        append y to line',
        '  return -1'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int fewest(int start, int goal, const vector<int>& factors, int M) {',
        '    vector<int> steps(M, -1);',
        '    steps[start] = 0;',
        '    vector<int> line = {start};',
        '    int head = 0;',
        '    while (head < (int)line.size()) {',
        '        int x = line[head];',
        '        head++;',
        '        if (x == goal) {',
        '            return steps[x];',
        '        }',
        '        for (int f : factors) {',
        '            int y = (long long)x * f % M;',
        '            if (steps[y] == -1) {',
        '                steps[y] = steps[x] + 1;',
        '                line.push_back(y);',
        '            }',
        '        }',
        '    }',
        '    return -1;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'If the numbers are places, what are the roads?',
          answer: 'One road for each factor, from $x$ to the rest of $x \\cdot f$.',
          choices: [
            { text: 'Each multiplication is a road', why: 'All roads cost one step, so the shortest way is what you look for.', right: true },
            { text: 'Each number is joined to the next larger one', why: 'You cannot add $1$ here.' },
            { text: 'There are no roads', why: 'Every step leads from one number to another.' }
          ],
          code: ['numbers are places, a multiplication is a road of length 1'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Take the number that was found first and try all factors.',
          choices: [
            { text: 'Take the oldest number in the line and multiply it by each factor', why: 'So numbers with few steps come first.', right: true },
            { text: 'Take the largest number, it is nearest to the goal', why: 'After taking the rest, size says nothing.' },
            { text: 'Multiply by the largest factor again and again', why: 'The goal may need other factors.' }
          ],
          code: ['put the start into a line', 'while the line has a next number x:', '  try every factor on x'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You get a number $y$. When do you write it down?',
          answer: 'Only if it was not reached before.',
          choices: [
            { text: 'If it is new, with one step more than $x$', why: 'An older entry has at most as many steps.', right: true },
            { text: 'Always', why: 'The search would run in circles.' },
            { text: 'Only if it is larger than $x$', why: 'The rest can also become smaller.' }
          ],
          code: ['put the start into a line', 'while the line has a next number x:', '  for each factor f: y = (x * f) mod M', '    if y is new: it needs one step more than x, append it to the line'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What must be stored for each number?',
          answer: 'The number of steps to it, or $-1$ if it was not reached.',
          choices: [
            { text: '`steps[y]`, for all numbers from $0$ to $M - 1$', why: 'It also shows which numbers are new.', right: true },
            { text: 'The factors used on the way', why: 'They are not asked for.' },
            { text: 'Only the last number', why: 'You would not notice when you come back to an old one.' }
          ],
          code: ['procedure fewest(start, goal, factors, M):', '  steps = array of size M filled with -1', '  steps[start] = 0', '  line = [start]', '  head = 0', 'while the line has a next number x: try every factor; append numbers that are new'],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'When may you stop?',
          answer: 'When the goal is taken from the line.',
          choices: [
            { text: 'When $x$ is the goal', why: 'Its steps are final, for near numbers come first.', right: true },
            { text: 'After $M$ steps in any case', why: 'The goal may come much earlier.' },
            { text: 'When a number appears twice', why: 'That happens often and means nothing.' }
          ],
          code: ['procedure fewest(start, goal, factors, M):', '  steps = array of size M filled with -1', '  steps[start] = 0', '  line = [start]', '  head = 0', '  while head < length of line:', '    x = line[head]', '    head = head + 1', '    if x == goal:', '      return steps[x]', '    for each f in factors:', '      y = (x * f) mod M', '      if steps[y] == -1:', '        steps[y] = steps[x] + 1', '        append y to line', '  return -1'],
          added: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The line runs empty and the goal has not appeared. What does that mean?',
          answer: 'It can never be reached.',
          choices: [
            { text: 'Return $-1$', why: 'Every number that can be reached has been tried.', right: true },
            { text: 'Start again with another factor', why: 'All factors were tried on each number.' },
            { text: 'Return $M$', why: 'That would claim a way that does not exist.' }
          ],
          code: ['procedure fewest(start, goal, factors, M):', '  steps = array of size M filled with -1', '  steps[start] = 0', '  line = [start]', '  head = 0', '  while head < length of line:', '    x = line[head]', '    head = head + 1', '    if x == goal:', '      return steps[x]', '    for each f in factors:', '      y = (x * f) mod M', '      if steps[y] == -1:', '        steps[y] = steps[x] + 1', '        append y to line', '  return -1'],
          added: [15]
        }
      ],
      generateSteps({ start, goal, factors, M }) {
        const count = Array(M).fill(-1);
        count[start] = 0;
        const line = [start];
        const steps = [];
        const seen = [start];
        let asks = 0;
        const push = (o, hot = []) => steps.push({ items: [], grid: reached(seen, count, hot), trays: [tray('line', line)], vars: { goal, found: seen.length }, ...o });
        push({ say: `Start with ${start}. Below each number stands how many steps it takes. The goal is ${goal}.`, pseudoLine: [1, 2, 3, 4], cppLine: [4, 5, 6, 7] }, [start]);
        while (line.length) {
          const x = line.shift();
          if (x === goal) {
            push({ say: `${goal} is the goal. It takes ${count[x]} ${count[x] === 1 ? 'step' : 'steps'}.`, pseudoLine: [8, 9], cppLine: [11, 12], result: count[x] }, [x]);
            return steps;
          }
          const o = { say: `Take ${x}. It is not the goal.`, pseudoLine: [5, 6, 7], cppLine: [8, 9, 10] };
          if (asks < 3) {
            asks++;
            const f = factors.at(-1);
            const y = (x * f) % M;
            o.ask = ask(`You are at ${x} and use the factor ${f}. Where do you get, if you keep the rest after dividing by ${M}?`, [y, `${x} · ${f} = ${x * f}${x * f >= M ? `, and the rest is ${y}` : ''}.`, true], [x * f, `Only the rest after dividing by ${M} is kept.`], [x + f, 'You multiply, you do not add.'], [(y + 1) % M, `${x} · ${f} = ${x * f}.`], [(y + 2) % M, `${x} · ${f} = ${x * f}.`]);
          }
          push(o, [x]);
          const fresh = [];
          for (const f of factors) {
            const y = (x * f) % M;
            if (count[y] < 0) {
              count[y] = count[x] + 1;
              seen.push(y);
              line.push(y);
              fresh.push(y);
            }
          }
          push({ say: `From ${x} you get ${factors.map((f) => (x * f) % M).join(', ')}. ${fresh.length ? `New: ${fresh.join(', ')}, with ${count[x] + 1} ${count[x] ? 'steps' : 'step'}.` : 'None of them is new.'}`, ...(fresh.length ? { pseudoLine: [12, 13, 14], cppLine: [16, 17, 18] } : { pseudoLine: [10, 11], cppLine: [14, 15] }) }, fresh);
        }
        push({ say: `Every number that can be reached has been tried. ${goal} is not among them.`, pseudoLine: 15, cppLine: 22, result: -1 });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting the rest. The numbers would grow without end.',
    'Letting `x * f` overflow. With $M = 100000$ the product can be larger than an `int` holds.',
    'Putting numbers into the line again although they were reached before.'
  ],
  quiz: [
    {
      q: 'What is the longest the search can take?',
      choices: [
        { text: 'Until all $M$ numbers have been tried with each factor', why: 'Each number enters the line at most once.', right: true },
        { text: 'For ever, if the goal cannot be reached', why: 'There are only $M$ numbers.' },
        { text: 'As many steps as the goal is large', why: 'The size of the goal says nothing.' }
      ]
    },
    {
      q: 'Start and goal are equal. What is the answer?',
      choices: [
        { text: '$0$', why: 'You are there already.', right: true },
        { text: '$1$', why: 'Not a single multiplication is needed.' },
        { text: '$-1$', why: 'The goal is reached at once.' }
      ]
    },
    {
      q: 'Why is the first time you reach a number also the best?',
      choices: [
        { text: 'Numbers with fewer steps are always taken first', why: 'So nobody can offer a shorter way later.', right: true },
        { text: 'Each number can be reached in one way only', why: 'Many products can give the same rest.' },
        { text: 'The factors are sorted', why: 'Their order does not matter.' }
      ]
    }
  ],
  cost: {
    time: '$O(M \\cdot f)$',
    timeExplain: 'Each of the $M$ numbers is taken at most once and tried with each of the $f$ factors.',
    space: '$O(M)$',
    spaceExplain: 'One entry for each number, and the line.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/minimum-multiplications-to-reach-end',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/minimum-multiplications-to-reach-end'
  }
};
