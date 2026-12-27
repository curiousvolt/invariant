// Nodes stand on an oval, so no edge runs through a third node.
const spot = (i, n) => ({ x: Math.round(50 - 46 * Math.cos((2 * Math.PI * i) / n)), y: Math.round(50 - 46 * Math.sin((2 * Math.PI * i) / n)) });

const draw = (adj, { tags = [], ...extra } = {}) => ({
  layout: 'free',
  directed: true,
  nodes: adj.map((_, i) => ({ id: `v${i}`, val: i, tag: tags[i] === undefined ? '' : String(tags[i]), ...spot(i, adj.length) })),
  edges: adj.flatMap((row, i) => row.filter((j) => j !== i).map((j) => ({ from: `v${i}`, to: `v${j}` }))),
  ...extra
});
export default {
  slug: 'course-schedule-i',
  topic: 'graphs',
  title: 'Course Schedule I',
  summary: 'There are $n$ courses, numbered $0$ to $n - 1$. A pair [a, b] says that course $b$ must be finished before course $a$. Can all courses be finished?',
  defaultInput: { n: 5, pairs: [[1, 0], [2, 1], [3, 2], [1, 3], [4, 0]] },
  extraInputs: [{ n: 1, pairs: [] }, { n: 2, pairs: [[1, 0]] }, { n: 2, pairs: [[1, 0], [0, 1]] }, { n: 4, pairs: [[1, 0], [2, 0], [3, 1], [3, 2]] }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 2);
    const pairs = [];
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) if (a !== b && Math.random() < (b < a ? 0.28 : 0.06)) pairs.push([a, b]);
    return { n, pairs };
  },
  expected({ n, pairs }) {
    // finish whatever has nothing open before it, until nothing moves
    const done = new Set();
    for (let size = -1; size !== done.size; ) {
      size = done.size;
      for (let c = 0; c < n; c++) if (pairs.every(([a, b]) => a !== c || done.has(b))) done.add(c);
    }
    return done.size === n;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](int n, const vector<vector<int>>& pairs) {',
    '    vector<vector<int>> can(n, vector<int>(n, 0));',
    '    for (auto& p : pairs) can[p[1]][p[0]] = 1;',
    '    for (int k = 0; k < n; ++k) for (int a = 0; a < n; ++a) for (int b = 0; b < n; ++b) if (can[a][k] && can[k][b]) can[a][b] = 1;',
    '    for (int a = 0; a < n; ++a) if (can[a][a]) return false;',
    '    return true;',
    '  };',
    '  if (canFinish(2, {{1, 0}}) != true) return 1;',
    '  if (canFinish(2, {{1, 0}, {0, 1}}) != false) return 1;',
    '  if (canFinish(3, {}) != true) return 1;',
    '  for (int t = 0; t < 500; ++t) {',
    '    int n = 1 + rand() % 10;',
    '    vector<vector<int>> pairs;',
    '    for (int k = rand() % (n + 3); k > 0 && n > 1; --k) { int a = rand() % n, b = rand() % n; if (a != b) pairs.push_back({a, b}); }',
    '    if (canFinish(n, pairs) != ref(n, pairs)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The task never says "graph" or "cycle". Seeing that it is about a cycle is most of the work.',
    uses: [
      { title: 'Study plans', detail: 'A university checks a new set of rules: if they contain a circle, no student can ever finish.' },
      { title: 'Installing programs', detail: 'A program needs others, which need others again. Before starting, the installer checks that this can be resolved.' }
    ]
  },
  story: {
    title: 'From words to arrows',
    text: 'Turn each pair into an arrow from the earlier course to the later one. "Everything can be finished" then means "there is an order that respects all arrows", and that is so exactly when there is no cycle. Kahn\'s algorithm answers it with a single count: how many courses can be finished one after the other?'
  },
  guessFirst: {
    question: 'A pair [a, b] means "b before a". The pairs are [1, 0], [2, 1] and [0, 2]. Can all three courses be finished?',
    choices: ['They cannot', 'They can, in the order 0, 1, 2', 'They can, in the order 2, 1, 0'],
    correctIndex: 0,
    explanation: '$0$ comes before $1$, $1$ before $2$, and $2$ before $0$. Every course waits for another one, so nobody can even begin.'
  },
  onlyOneNote: 'You could also look for a cycle with the three marks from "Detect a cycle in a directed graph". Both ways take the same time. Counting has no nested calls, so a very long chain is no danger.',
  approaches: [
    {
      id: 'count-finished',
      name: 'Finish what is free and count',
      wasteful: null,
      idea: 'Make an arrow from $b$ to $a$ for each pair, and count for each course how many others it waits for. Finish free courses one by one. If all $n$ get finished, the answer is yes.',
      hasCallStack: false,
      pseudo: [
        'procedure canFinish(n, pairs):',
        '  next = array of size n filled with empty list',
        '  waits = array of size n filled with 0',
        '  for each p in pairs:',
        '    a = p[0]',
        '    b = p[1]',
        '    append a to next[b]',
        '    waits[a] = waits[a] + 1',
        '  line = empty list',
        '  for c from 0 to n - 1:',
        '    if waits[c] == 0:',
        '      append c to line',
        '  done = 0',
        '  while done < length of line:',
        '    c = line[done]',
        '    done = done + 1',
        '    for each a in next[c]:',
        '      waits[a] = waits[a] - 1',
        '      if waits[a] == 0:',
        '        append a to line',
        '  return done == n'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'bool canFinish(int n, vector<vector<int>> pairs) {',
        '    vector<vector<int>> next(n, vector<int>());',
        '    vector<int> waits(n, 0);',
        '    for (auto& p : pairs) {',
        '        int a = p[0];',
        '        int b = p[1];',
        '        next[b].push_back(a);',
        '        waits[a]++;',
        '    }',
        '    vector<int> line;',
        '    for (int c = 0; c < n; ++c) {',
        '        if (waits[c] == 0) {',
        '            line.push_back(c);',
        '        }',
        '    }',
        '    int done = 0;',
        '    while (done < static_cast<int>(line.size())) {',
        '        int c = line[done];',
        '        done++;',
        '        for (int a : next[c]) {',
        '            waits[a]--;',
        '            if (waits[a] == 0) {',
        '                line.push_back(a);',
        '            }',
        '        }',
        '    }',
        '    return done == n;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'A student may take any course that waits for nothing. What does it mean if at some point no course is free, but some are left?',
          answer: 'The ones left wait for each other in a circle. They can never be finished.',
          choices: [
            { text: 'The rest wait for each other in a circle', why: 'Each one left waits for another one left. Follow that, and you come round.', right: true },
            { text: 'The student chose a bad order', why: 'Finishing a free course never blocks another, so the order does not matter.' },
            { text: 'The student has to wait a little', why: 'Nothing will change by itself.' }
          ],
          code: ['finish free courses as long as there are any; were all of them finished?'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What happens each time a course is finished?',
          answer: 'Every course that needs it waits for one course less.',
          choices: [
            { text: 'Later courses wait for one course less', why: 'Those that drop to $0$ are free now.', right: true },
            { text: 'All other courses wait for one less', why: 'Only those that need this very course.' },
            { text: 'Earlier courses become free', why: 'They were finished before.' }
          ],
          code: ['line = all free courses', 'while the line has a waiting course:', '  finish the course at the front', '  each course that needs it waits for one less', 'answer: all finished?'],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The pair is [3, 1]. In which list do you write what?',
          answer: 'Write $3$ into the list of $1$: when $1$ is finished, look at $3$. And $3$ waits for one course more.',
          choices: [
            { text: '$3$ into the list of $1$, and `waits[3]` goes up', why: '$1$ comes first, so the arrow goes from $1$ to $3$.', right: true },
            { text: '$1$ into the list of $3$, and `waits[1]` goes up', why: 'That turns the rule round: $3$ before $1$.' },
            { text: 'Both into each other\'s list', why: 'Then the two would wait for each other.' }
          ],
          code: ['for each p in pairs:', '  course p[0] waits for course p[1]', 'line = all free courses', 'while the line has a waiting course:', '  c = the front of the line', '  for each a that needs c: waits[a] = waits[a] - 1, and if it is free, append it'],
          added: [0, 1, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Do you have to store the order in which courses are finished to answer yes or no?',
          answer: 'Only the number of finished courses is compared with $n$. The line holds the order anyway.',
          choices: [
            { text: 'Their number is enough', why: 'If $n$ courses were finished, none is left.', right: true },
            { text: 'The order must be checked afterwards', why: 'It is valid by the way it is made.' },
            { text: 'The number of pairs is needed', why: 'It says nothing about circles.' }
          ],
          code: ['next = array of size n filled with empty list', 'waits = array of size n filled with 0', 'for each p in pairs:', '  append p[0] to the list of p[1]', '  waits[p[0]] goes up by 1', 'line = all free courses', 'done = 0', 'while done < length of line:', '  c = line[done]', '  done = done + 1', '  for each a in next[c]: waits[a] = waits[a] - 1, and if it is free, append it'],
          added: [0, 1, 3, 4, 6, 7, 8, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'The line is used up. `done` is $3$ and $n$ is $5$. What is the answer?',
          answer: 'No: two courses never became free.',
          choices: [
            { text: 'Not all can be finished', why: '$3$ is not $5$, so some courses wait in a circle.', right: true },
            { text: 'All can be finished, the line is empty', why: 'The line runs out in every case. The count decides.' },
            { text: 'It cannot be told yet', why: 'Nothing will change any more, so this is final.' }
          ],
          code: ['next and waits from the pairs', 'line = empty list', 'for c from 0 to n - 1:', '  if waits[c] == 0:', '    append c to line', 'done = 0', 'while done < length of line:', '  c = line[done]', '  done = done + 1', '  for each a in next[c]:', '    waits[a] = waits[a] - 1', '    if waits[a] == 0:', '      append a to line', 'return done == n'],
          added: [1, 2, 3, 4, 10, 11, 12, 13]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'There are no pairs at all. What does the code answer?',
          answer: 'Yes. All courses are free at the start, so all are finished.',
          choices: [
            { text: 'All can be finished', why: 'Every count is $0$, and `done` reaches $n$.', right: true },
            { text: 'Not all can be finished', why: 'Nothing holds any course back.' },
            { text: 'The loop is skipped, so `done` stays $0$', why: 'The line holds all $n$ courses at the start.' }
          ],
          code: ['procedure canFinish(n, pairs):', '  next = array of size n filled with empty list', '  waits = array of size n filled with 0', '  for each p in pairs:', '    a = p[0]', '    b = p[1]', '    append a to next[b]', '    waits[a] = waits[a] + 1', '  line = empty list', '  for c from 0 to n - 1:', '    if waits[c] == 0:', '      append c to line', '  done = 0', '  while done < length of line:', '    c = line[done]', '    done = done + 1', '    for each a in next[c]:', '      waits[a] = waits[a] - 1', '      if waits[a] == 0:', '        append a to line', '  return done == n'],
          added: [0, 1, 2, 3, 4, 5, 6, 7]
        }
      ],
      generateSteps({ n, pairs }) {
        const next = Array.from({ length: n }, () => []);
        const waits = Array(n).fill(0);
        for (const [a, b] of pairs) { next[b].push(a); waits[a]++; }
        const line = waits.map((w, c) => (w ? -1 : c)).filter((c) => c >= 0);
        const steps = [];
        let done = 0;
        let asks = 0;
        const push = (o, active = [], found = []) => steps.push({
          items: [],
          graph: draw(next, { tags: waits, active: active.map((i) => `v${i}`), found: found.map((i) => `v${i}`), done: line.slice(0, done).filter((v) => !active.includes(v)).map((i) => `v${i}`) }),
          trays: [{ label: 'free courses', items: line.slice(done).map((v) => ({ id: `w${v}`, val: v })), active: [] }, { label: 'finished', items: line.slice(0, done).map((v) => ({ id: `d${v}`, val: v })), active: [] }],
          ...o
        });
        push({ say: `Each arrow goes from the earlier course to the later one. The small numbers say how many courses each one waits for. ${line.length ? `Free: ${line.join(', ')}.` : 'None is free.'}`, vars: { n, done }, pseudoLine: [6, 7, 10, 11], cppLine: [9, 10, 14, 15] }, [], line);
        while (done < line.length) {
          const c = line[done++];
          const free = next[c].filter((a) => waits[a] === 1);
          next[c].forEach((a) => waits[a]--);
          free.forEach((a) => line.push(a));
          push({ say: `Finish course ${c}. ${next[c].length ? `Needed by ${next[c].join(', ')}.${free.length ? ` Free now: ${free.join(', ')}.` : ' None of them is free yet.'}` : 'No other course needs it.'}`, vars: { c, done }, pseudoLine: free.length ? [14, 15, 16, 17, 18, 19] : next[c].length ? [14, 15, 16, 17, 18] : [14, 15, 16], cppLine: free.length ? [20, 21, 22, 23, 24, 25] : next[c].length ? [20, 21, 22, 23, 24] : [20, 21, 22] }, [c], free);
          if (asks < 2 && done === line.length) {
            asks++;
            const all = done === n;
            push({
              say: `No free course is left. ${done} of ${n} are finished.`,
              ask: { q: `No course is free any more, and ${done} of ${n} are finished. What follows?`, choices: [
                { text: 'All courses can be finished', why: all ? 'Every one of them has been.' : `${n - done} course${n - done === 1 ? ' is' : 's are'} still waiting.`, right: all },
                { text: 'The rest can never be finished', why: all ? 'There is no rest: all of them are finished.' : 'They wait for each other, and nothing else can change that.', right: !all },
                { text: 'Another order might give a different result', why: 'Finishing a free course never blocks another, so every order ends the same way.' }
              ] },
              vars: { n, done }, pseudoLine: 13, cppLine: 19
            });
          }
        }
        push({ say: done === n ? `All ${n} courses are finished. The answer is yes.` : `Only ${done} of ${n} are finished. The answer is no.`, vars: { n, done }, pseudoLine: 20, cppLine: 29, result: done === n });
        return steps;
      }
    }
  ],
  slips: [
    'Turning the arrows round. For yes or no it makes no difference, but the order would come out backwards.',
    'Answering yes because the line is empty at the end. It always is.',
    'Counting a course as finished when it is found, before it is free.'
  ],
  quiz: [
    {
      q: 'There are $4$ courses with the pairs [1, 0], [2, 0], [3, 1] and [3, 2]. Can all be finished?',
      choices: [
        { text: 'They can', why: 'For example 0, 1, 2, 3. Two ways from 0 to 3 are not a circle.', right: true },
        { text: 'They cannot, there is a circle through all four', why: 'The arrows all lead from 0 towards 3.' },
        { text: 'Only three of them', why: '3 is free as soon as 1 and 2 are finished.' }
      ]
    },
    {
      q: 'Course $2$ is on no circle, but it needs course $1$, which is on one. Is course $2$ finished?',
      choices: [
        { text: 'It is never finished', why: 'It waits for a course that will never be free.', right: true },
        { text: 'It is finished, since it is on no circle', why: 'Whoever waits for a circle is stuck as well.' },
        { text: 'It is finished first', why: 'It has to wait for course 1.' }
      ]
    },
    {
      q: 'How can you find out which courses cannot be finished?',
      choices: [
        { text: 'Those with a count above $0$ at the end', why: 'They are still waiting for something.', right: true },
        { text: 'Those with the most arrows', why: 'Many arrows are no problem if they lead to free courses.' },
        { text: 'The last ones in the line', why: 'Everything in the line has been finished.' }
      ]
    }
  ],
  cost: {
    time: '$O(n + m)$',
    timeExplain: 'For $n$ courses and $m$ pairs. Each course is finished at most once, and each pair is used twice.',
    space: '$O(n + m)$',
    spaceExplain: 'The lists hold one entry for each pair.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/course-schedule-i',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/course-schedule-i'
  }
};
