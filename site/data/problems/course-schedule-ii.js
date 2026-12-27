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
  slug: 'course-schedule-ii',
  topic: 'graphs',
  title: 'Course Schedule II',
  summary: 'There are $n$ courses, numbered $0$ to $n - 1$. A pair [a, b] says that course $b$ must be finished before course $a$. Return an order in which all courses can be taken, or an empty list if there is none. Free courses are taken in the order in which they became free, smaller numbers first at the start.',
  defaultInput: { n: 6, pairs: [[3, 5], [1, 3], [1, 4], [0, 4], [2, 0]] },
  extraInputs: [{ n: 1, pairs: [] }, { n: 2, pairs: [[0, 1]] }, { n: 3, pairs: [[1, 0], [2, 1], [1, 2]] }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 2);
    const name = Array.from({ length: n }, (_, i) => i).sort(() => Math.random() - 0.5);
    const pairs = [];
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) if (a !== b && Math.random() < (b < a ? 0.28 : 0.03)) pairs.push([name[a], name[b]]);
    return { n, pairs };
  },
  expected({ n, pairs }) {
    // look up the open conditions afresh each time, with no counters
    const taken = [];
    const free = (c) => pairs.every(([a, b]) => a !== c || taken.includes(b));
    const line = Array.from({ length: n }, (_, c) => c).filter(free);
    while (taken.length < line.length) {
      const c = line[taken.length];
      taken.push(c);
      pairs.filter(([a, b]) => b === c && free(a)).forEach(([a]) => line.push(a));
    }
    return taken.length === n ? taken : [];
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto possible = [](int n, const vector<vector<int>>& pairs) {',
    '    vector<vector<int>> can(n, vector<int>(n, 0));',
    '    for (auto& p : pairs) can[p[1]][p[0]] = 1;',
    '    for (int k = 0; k < n; ++k) for (int a = 0; a < n; ++a) for (int b = 0; b < n; ++b) if (can[a][k] && can[k][b]) can[a][b] = 1;',
    '    for (int a = 0; a < n; ++a) if (can[a][a]) return false;',
    '    return true;',
    '  };',
    '  auto good = [](int n, const vector<vector<int>>& pairs, const vector<int>& order) {',
    '    if ((int)order.size() != n) return false;',
    '    vector<int> at(n, -1);',
    '    for (int i = 0; i < n; ++i) { if (order[i] < 0 || order[i] >= n || at[order[i]] >= 0) return false; at[order[i]] = i; }',
    '    for (auto& p : pairs) if (at[p[1]] > at[p[0]]) return false;',
    '    return true;',
    '  };',
    '  if (courseOrder(4, {{1, 0}, {2, 1}, {3, 2}}) != vector<int>{0, 1, 2, 3}) return 1;',
    '  if (!courseOrder(2, {{1, 0}, {0, 1}}).empty()) return 1;',
    '  for (int t = 0; t < 500; ++t) {',
    '    int n = 1 + rand() % 10;',
    '    vector<vector<int>> pairs;',
    '    for (int k = rand() % (n + 3); k > 0 && n > 1; --k) { int a = rand() % n, b = rand() % n; if (a != b) pairs.push_back({a, b}); }',
    '    vector<int> got = courseOrder(n, pairs);',
    '    if (possible(n, pairs) ? !good(n, pairs, got) : !got.empty()) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: '"Course Schedule I" asks whether it can be done. Here you hand over the plan, and the code hardly changes.',
    uses: [
      { title: 'A plan for the year', detail: 'Given the rules, print the courses in an order that never breaks one.' },
      { title: 'Moving a database', detail: 'Tables that refer to others must be filled after them. The order comes from the same walk.' }
    ]
  },
  story: {
    title: 'The line is the answer',
    text: 'In Kahn\'s algorithm the waiting line never forgets: nodes are added at the back, and a position moves along. When it is over, the line holds every course in the order in which it was taken. So the list you used for the work is also the result. Only one question remains: did all courses get into it?'
  },
  guessFirst: {
    question: 'A pair [a, b] means "b before a". For the pairs [0, 1] and [2, 0], which order works?',
    choices: ['$0, 1, 2$', '$2, 0, 1$', '$1, 0, 2$'],
    correctIndex: 2,
    explanation: '$1$ comes before $0$, and $0$ before $2$. Read each pair from right to left. It is easy to turn this round by mistake.'
  },
  onlyOneNote: 'A depth-first walk with three marks also works: write each course down when it is finished, then reverse the list. It has to look for cycles separately, which the counting way does by itself.',
  approaches: [
    {
      id: 'kahn-order',
      name: 'Take free courses and keep the line',
      wasteful: null,
      idea: 'Count for each course how many others it waits for. Take free courses from a waiting line and lower the counts of those that need them. If all $n$ courses came into the line, it is the plan.',
      hasCallStack: false,
      pseudo: [
        'procedure courseOrder(n, pairs):',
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
        '  head = 0',
        '  while head < length of line:',
        '    c = line[head]',
        '    head = head + 1',
        '    for each a in next[c]:',
        '      waits[a] = waits[a] - 1',
        '      if waits[a] == 0:',
        '        append a to line',
        '  if length of line < n:',
        '    return empty list',
        '  return line'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> courseOrder(int n, vector<vector<int>> pairs) {',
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
        '    int head = 0;',
        '    while (head < static_cast<int>(line.size())) {',
        '        int c = line[head];',
        '        head++;',
        '        for (int a : next[c]) {',
        '            waits[a]--;',
        '            if (waits[a] == 0) {',
        '                line.push_back(a);',
        '            }',
        '        }',
        '    }',
        '    if (static_cast<int>(line.size()) < n) {',
        '        return {};',
        '    }',
        '    return line;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You plan a dinner with rules like "wash the vegetables before cutting them". How do you make the plan?',
          answer: 'Write down something that waits for nothing, cross it off everywhere, and repeat.',
          choices: [
            { text: 'Write down a free task, cross it off, repeat', why: 'Whatever you write down has all its conditions behind it.', right: true },
            { text: 'Write down everything and swap wrong pairs', why: 'One swap can break another rule.' },
            { text: 'Begin with the last dish and guess backwards', why: 'Working backwards is possible, but it too must follow the rules and not guess.' }
          ],
          code: ['again and again: write down a free course'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'You take a free course from the line. Which other courses do you look at?',
          answer: 'Those that need it. One of their conditions is now met.',
          choices: [
            { text: 'Those that need this course', why: 'Only they can become free now.', right: true },
            { text: 'Those that this course needs', why: 'They were taken earlier.' },
            { text: 'All courses', why: 'It would work, but costs $n$ looks for each course.' }
          ],
          code: ['line = all free courses', 'while the line has a waiting course:', '  c = the front of the line', '  each course that needs c waits for one less', '  those that are free now join the line'],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What must be prepared so that "who needs $c$?" is answered at once?',
          answer: 'A list for each course with the courses that need it.',
          choices: [
            { text: 'A list for each course of those that need it', why: 'For the pair [a, b], write $a$ into the list of $b$.', right: true },
            { text: 'The pairs, sorted by their first number', why: 'The first number is the course that waits, not the one it waits for.' },
            { text: 'A list for each course of those it needs', why: 'That answers the opposite question.' }
          ],
          code: ['for each p in pairs: append p[0] to next[p[1]]', 'line = all free courses', 'while the line has a waiting course:', '  c = the front of the line', '  for each a in next[c]:', '    a waits for one less; if it is free, append it to line'],
          added: [0, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Do you need a separate list for the finished plan?',
          answer: 'The line is enough. Courses are added at the back and never removed.',
          choices: [
            { text: 'The line already is the plan', why: 'It holds the courses in the order they are taken.', right: true },
            { text: 'A second list is needed', why: 'It would hold the same courses in the same order.' },
            { text: 'The counts are the plan', why: 'They are all $0$ at the end.' }
          ],
          code: ['next = array of size n filled with empty list', 'waits = array of size n filled with 0', 'fill next and waits from the pairs', 'line = all free courses', 'head = 0', 'while head < length of line:', '  c = line[head]', '  head = head + 1', '  for each a in next[c]:', '    waits[a] = waits[a] - 1', '    if it is free, append a to line', 'return line'],
          added: [0, 1, 2, 4, 5, 6, 7, 9, 11]
        },
        {
          label: '5. The decision (condition)',
          question: 'The line holds $4$ courses at the end, and $n$ is $6$. What do you return?',
          answer: 'An empty list. Two courses are caught in a circle, so no full plan exists.',
          choices: [
            { text: 'An empty list', why: 'Half a plan does not solve the task.', right: true },
            { text: 'The $4$ courses', why: 'The task asks for an order of all courses.' },
            { text: 'The $4$ courses, then the other two in any order', why: 'Those two can never be taken.' }
          ],
          code: ['fill next and waits from the pairs', 'line = all free courses', 'head = 0', 'while head < length of line:', '  c = line[head]', '  head = head + 1', '  for each a in next[c]:', '    waits[a] = waits[a] - 1', '    if waits[a] == 0:', '      append a to line', 'if length of line < n:', '  return empty list', 'return line'],
          added: [8, 9, 10, 11]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'There are $3$ courses and no pairs. What is returned?',
          answer: '$0, 1, 2$. All are free at the start and join in this order.',
          choices: [
            { text: '$[0, 1, 2]$', why: 'The loop that fills the line goes from small to large.', right: true },
            { text: 'An empty list', why: 'That would mean that it is impossible.' },
            { text: '$[0]$', why: 'All free courses join, not only the first.' }
          ],
          code: ['procedure courseOrder(n, pairs):', '  next = array of size n filled with empty list', '  waits = array of size n filled with 0', '  for each p in pairs:', '    a = p[0]', '    b = p[1]', '    append a to next[b]', '    waits[a] = waits[a] + 1', '  line = empty list', '  for c from 0 to n - 1:', '    if waits[c] == 0:', '      append c to line', '  head = 0', '  while head < length of line:', '    c = line[head]', '    head = head + 1', '    for each a in next[c]:', '      waits[a] = waits[a] - 1', '      if waits[a] == 0:', '        append a to line', '  if length of line < n:', '    return empty list', '  return line'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
        }
      ],
      generateSteps({ n, pairs }) {
        const next = Array.from({ length: n }, () => []);
        const waits = Array(n).fill(0);
        for (const [a, b] of pairs) { next[b].push(a); waits[a]++; }
        const line = waits.map((w, c) => (w ? -1 : c)).filter((c) => c >= 0);
        const steps = [];
        let head = 0;
        let asks = 0;
        const push = (o, active = [], found = []) => steps.push({
          items: [],
          graph: draw(next, { tags: waits, active: active.map((i) => `v${i}`), found: found.map((i) => `v${i}`), done: line.slice(0, head).filter((v) => !active.includes(v)).map((i) => `v${i}`) }),
          trays: [{ label: 'line', items: line.map((v) => ({ id: `w${v}`, val: v })), active: head < line.length ? [head] : [] }],
          ...o
        });
        push({ say: `Arrows go from the earlier course to the later one. The small numbers say how many courses each one waits for. ${line.length ? `Free: ${line.join(', ')}.` : 'None is free.'}`, vars: { n, head }, pseudoLine: [6, 7, 10, 11], cppLine: [9, 10, 14, 15] }, [], line);
        while (head < line.length) {
          const c = line[head];
          const free = next[c].filter((a) => waits[a] === 1);
          const held = next[c].filter((a) => waits[a] > 1);
          if (asks < 3 && next[c].length && (held.length || asks < 1)) {
            asks++;
            const a = held[0] ?? free[0];
            const ok = waits[a] === 1;
            push({
              say: `Course ${c} is next. It is needed by ${next[c].join(', ')}.`,
              ask: { q: `Course ${a} waits for ${waits[a]} course${waits[a] === 1 ? '' : 's'}, and one of them is ${c}. You take ${c} now. What happens to ${a}?`, choices: [
                { text: `${a} joins the line`, why: ok ? `${c} was the last one it waited for.` : `It still waits for ${waits[a] - 1} more.`, right: ok },
                { text: `${a} waits for one less but does not join`, why: ok ? 'Its count drops to 0, so it is free.' : `Its count drops to ${waits[a] - 1}, not to 0.`, right: !ok },
                { text: `${a} is moved to the front of the line`, why: 'Courses always join at the back.' }
              ] },
              vars: { c, head }, pseudoLine: [14, 15, 16], cppLine: [20, 21, 22]
            }, [c]);
          }
          head++;
          next[c].forEach((a) => waits[a]--);
          free.forEach((a) => line.push(a));
          push({ say: `Take course ${c}. ${free.length ? `Free now: ${free.join(', ')}.` : next[c].length ? 'Nobody becomes free yet.' : 'Nobody needs it.'}`, vars: { c, head }, pseudoLine: free.length ? [16, 17, 18, 19] : next[c].length ? [16, 17, 18] : [14, 15, 16], cppLine: free.length ? [22, 23, 24, 25] : next[c].length ? [22, 23, 24] : [20, 21, 22] }, [c], free);
        }
        const ok = line.length === n;
        push({ say: ok ? `All ${n} courses are in the line: ${line.join(', ')}.` : `Only ${line.length} of ${n} courses came into the line. There is no plan.`, vars: { n, head }, pseudoLine: ok ? 22 : [20, 21], cppLine: ok ? 32 : [29, 30], result: ok ? [...line] : [] });
        return steps;
      }
    }
  ],
  slips: [
    'Reading a pair the wrong way round. [a, b] means $b$ first.',
    'Returning a half-finished order when there is a circle.',
    'Forgetting courses that appear in no pair. They belong into the plan too.'
  ],
  quiz: [
    {
      q: 'The pairs are [1, 0] and [2, 0], with $n = 3$. How many valid orders are there?',
      choices: [
        { text: '$2$', why: '0 comes first, then 1 and 2 in either order.', right: true },
        { text: '$1$', why: '1 and 2 do not depend on each other.' },
        { text: '$6$', why: 'Orders that do not begin with 0 break a rule.' }
      ]
    },
    {
      q: 'You want the valid order that begins with the smallest possible numbers. What do you change?',
      choices: [
        { text: 'Always take the smallest free course', why: 'A heap in place of the line hands it to you quickly.', right: true },
        { text: 'Sort the finished order', why: 'That would break the rules.' },
        { text: 'Sort the pairs', why: 'The order of the pairs does not make the smallest free course come first.' }
      ]
    },
    {
      q: 'Any number of courses can be taken in the same term. How do you find the smallest number of terms?',
      choices: [
        { text: 'Take the line level by level and count the levels', why: 'All courses that are free at the start of a term are taken together.', right: true },
        { text: 'Divide $n$ by the number of free courses', why: 'The number of free courses changes from term to term.' },
        { text: 'It is always $n$', why: 'Independent courses can share a term.' }
      ]
    }
  ],
  cost: {
    time: '$O(n + m)$',
    timeExplain: 'For $n$ courses and $m$ pairs. Each course is taken at most once, and each pair is used twice.',
    space: '$O(n + m)$',
    spaceExplain: 'The lists hold one entry for each pair.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/course-schedule-ii',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/course-schedule-ii'
  }
};
