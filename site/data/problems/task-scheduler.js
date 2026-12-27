// Each cell of a grid is a tile with an id of its own.
const asTiles = (grid) => ({ ...grid, rows: grid.rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))) });

export default {
  slug: 'task-scheduler',
  topic: 'heaps',
  title: 'Task Scheduler',
  summary: 'A machine has a list of tasks, each named by a letter, and does one per unit of time, in any order. Between two tasks with the same letter there must be at least $n$ units of time. The machine may stand still. What is the shortest total time?',
  defaultInput: { tasks: ['A', 'A', 'A', 'B', 'B', 'C'], n: 2 },
  extraInputs: [{ tasks: ['A'], n: 3 }, { tasks: ['A', 'A', 'B'], n: 0 }, { tasks: ['A', 'A', 'A'], n: 2 }, { tasks: ['A', 'B', 'C', 'D', 'A', 'B'], n: 1 }],
  makeInput() {
    const tasks = ['A', 'A', ...Array.from({ length: 4 + Math.floor(Math.random() * 3) }, () => 'AABCD'[Math.floor(Math.random() * 5)])];
    return { tasks, n: 1 + Math.floor(Math.random() * 3) };
  },
  expected({ tasks, n }) {
    // try everything: all states that can be reached after 1, 2, 3, ... units of time
    const names = [...new Set(tasks)];
    let states = new Map([['', names.map((c) => [tasks.filter((t) => t === c).length, 0])]]);
    for (let time = 0; ; time++) {
      const next = new Map();
      for (const s of states.values()) {
        if (s.every(([left]) => left === 0)) return time;
        for (let pick = -1; pick < s.length; pick++) {
          if (pick >= 0 && (s[pick][0] === 0 || s[pick][1] > 0)) continue;
          const t = s.map(([left, wait], i) => (i === pick ? [left - 1, n] : [left, Math.max(0, wait - 1)]));
          next.set(JSON.stringify(t), t);
        }
      }
      states = next;
    }
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    '#include <map>',
    'int main() {',
    '  auto ref = [](const vector<char>& tasks, int n) {',
    '    map<char, int> count;',
    '    for (char c : tasks) count[c]++;',
    '    vector<pair<int, int>> start;',
    '    for (auto& p : count) start.push_back({p.second, 0});',
    '    set<vector<pair<int, int>>> states = {start};',
    '    for (int time = 0; ; ++time) {',
    '      set<vector<pair<int, int>>> next;',
    '      for (auto& s : states) {',
    '        bool over = true;',
    '        for (auto& p : s) if (p.first > 0) over = false;',
    '        if (over) return time;',
    '        for (int pick = -1; pick < (int)s.size(); ++pick) {',
    '          if (pick >= 0 && (s[pick].first == 0 || s[pick].second > 0)) continue;',
    '          auto t = s;',
    '          for (auto& p : t) if (p.second > 0) p.second--;',
    '          if (pick >= 0) { t[pick].first--; t[pick].second = n; }',
    '          next.insert(t);',
    '        }',
    '      }',
    '      states = next;',
    '    }',
    '  };',
    '  if (leastTime({\'A\', \'A\', \'A\', \'B\', \'B\', \'B\'}, 2) != 8) return 1;',
    '  if (leastTime({\'A\', \'C\', \'A\', \'B\', \'D\', \'B\'}, 1) != 6) return 1;',
    '  if (leastTime({\'A\', \'A\', \'A\'}, 0) != 3) return 1;',
    '  if (leastTime({\'Z\'}, 50) != 1) return 1;',
    '  for (int t = 0; t < 150; ++t) {',
    '    vector<char> tasks(1 + rand() % 8);',
    '    int kinds = 1 + rand() % 4, n = rand() % 4;',
    '    for (char& c : tasks) c = (char)(\'A\' + min(rand() % kinds, rand() % kinds));',
    '    if (leastTime(tasks, n) != ref(tasks, n)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Only the most frequent letter really costs time. Everything else fills the gaps that it leaves.',
    uses: [
      { title: 'Asking a web service', detail: 'A service accepts the same kind of request only every few seconds. In between you send other kinds.' },
      { title: 'Training plans', detail: 'The same muscles need days of rest. Good plans fill those days with other exercises.' }
    ]
  },
  story: {
    title: 'The busiest letter sets the pace',
    text: 'Say $A$ occurs most often. Between two $A$ tasks there must be $n$ units of time, so the $A$s cut the time into rounds of $n + 1$ units. The other letters go into the gaps. If the gaps are not filled, the machine waits. So always do first what is still left most often: whatever you put off now would need its own gaps later.'
  },
  guessFirst: {
    question: 'The tasks are $A, A, A$ and $B$, with $n = 2$. How long does it take?',
    choices: ['$4$ units', '$9$ units', '$7$ units'],
    correctIndex: 2,
    explanation: 'A B – A – – A. The three $A$s need $1 + 3 + 3 = 7$ units, and $B$ fits into a gap.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'rounds',
      name: 'Rounds with a heap',
      wasteful: null,
      idea: 'Work in rounds of $n + 1$ units. In each round, do each letter at most once, those with the most tasks left first. A max-heap hands them over. If tasks remain and the round is not full, the machine waits for the rest of it.',
      hasCallStack: false,
      pseudo: [
        'procedure leastTime(tasks, n):',
        '  count = empty map',
        '  for each c in tasks:',
        '    count[c] = count[c] + 1',
        '  heap = empty max-heap',
        '  for each (c, m) in count:',
        '    push m onto heap',
        '  time = 0',
        '  while heap is not empty:',
        '    done = 0',
        '    later = empty list',
        '    while done <= n and heap is not empty:',
        '      m = largest of heap',
        '      pop the largest from heap',
        '      done = done + 1',
        '      if m > 1:',
        '        append m - 1 to later',
        '    for each m in later:',
        '      push m onto heap',
        '    if heap is empty:',
        '      time = time + done',
        '    else:',
        '      time = time + n + 1',
        '  return time'
      ],
      cpp: [
        '#include <vector>',
        '#include <queue>',
        '#include <unordered_map>',
        'using namespace std;',
        '',
        'int leastTime(vector<char> tasks, int n) {',
        '    unordered_map<char, int> count;',
        '    for (char c : tasks) {',
        '        count[c]++;',
        '    }',
        '    priority_queue<int> heap;',
        '    for (auto& p : count) {',
        '        heap.push(p.second);',
        '    }',
        '    int time = 0;',
        '    while (!heap.empty()) {',
        '        int done = 0;',
        '        vector<int> later;',
        '        while (done <= n && !heap.empty()) {',
        '            int m = heap.top();',
        '            heap.pop();',
        '            done++;',
        '            if (m > 1) {',
        '                later.push_back(m - 1);',
        '            }',
        '        }',
        '        for (int m : later) {',
        '            heap.push(m);',
        '        }',
        '        if (heap.empty()) {',
        '            time += done;',
        '        } else {',
        '            time += n + 1;',
        '        }',
        '    }',
        '    return time;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You have $5$ pages of maths and $1$ page of history to do, and never two pages of the same subject in a row. Which do you begin with?',
          answer: 'Maths. There is so much of it that every gap between its pages counts.',
          choices: [
            { text: 'Maths, since most of it is left', why: 'The subject with the most pages needs the most gaps.', right: true },
            { text: 'History, to get it out of the way', why: 'Then it can no longer fill a gap between maths pages.' },
            { text: 'It makes no difference', why: 'Beginning with history costs one unit of time more here.' }
          ],
          code: ['always do the letter with the most tasks left, as far as it is allowed'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'The same letter may come again after $n$ other units. How long is one round in which every letter comes at most once?',
          answer: '$n + 1$ units: the letter itself and $n$ units after it.',
          choices: [
            { text: '$n + 1$ units', why: 'One for the letter and $n$ for the gap.', right: true },
            { text: '$n$ units', why: 'Then the letter would come again one unit too early.' },
            { text: 'As many as there are letters', why: 'With few letters the round has to be filled with waiting.' }
          ],
          code: ['while tasks are left:', '  a round of n + 1 units, each letter at most once'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Which letters go into a round with $n + 1$ places?',
          answer: 'The $n + 1$ letters with the most tasks left, or all of them if there are fewer.',
          choices: [
            { text: 'Those with the most tasks left', why: 'So the counts stay as even as possible, and later rounds can be filled.', right: true },
            { text: 'Those with the fewest tasks left', why: 'At the end one letter would be left alone and need long waits.' },
            { text: 'Those that come first in the alphabet', why: 'The names have nothing to do with it.' }
          ],
          code: ['while tasks are left:', '  up to n + 1 times: take the letter with the most tasks left, do one of them', '  those that have tasks left take part in the next round'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'You take a count out of the heap and do one task. When may it go back into the heap?',
          answer: 'After the round. Until then it waits in a list, or it could come twice in the same round.',
          choices: [
            { text: 'After the round is over', why: 'The list `later` keeps it out until then.', right: true },
            { text: 'At once, smaller by one', why: 'If it is still the largest, the same letter would come again directly.' },
            { text: 'Never', why: 'The remaining tasks of this letter would be forgotten.' }
          ],
          code: ['heap = max-heap with the count of each letter', 'time = 0', 'while heap is not empty:', '  done = 0', '  later = empty list', '  up to n + 1 times: take the largest m, done = done + 1, append m - 1 to later', '  put everything in later back onto heap', '  add the length of the round to time', 'return time'],
          added: [0, 1, 3, 4, 5, 6, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'A round has $4$ places, but only $2$ letters were left to do. How much time does it take?',
          answer: '$4$ if one of them has tasks left, because the machine must wait. $2$ if nothing is left, because then it is over.',
          choices: [
            { text: '$4$ if tasks remain, otherwise $2$', why: 'Waiting makes sense only if something comes after it.', right: true },
            { text: '$4$ in every case', why: 'After the last task nobody has to wait.' },
            { text: '$2$ in every case', why: 'The next round would then repeat a letter too early.' }
          ],
          code: ['heap = max-heap with the count of each letter', 'time = 0', 'while heap is not empty:', '  done = 0', '  later = empty list', '  while done <= n and heap is not empty:', '    m = largest of heap', '    pop the largest from heap', '    done = done + 1', '    if m > 1:', '      append m - 1 to later', '  for each m in later: push m onto heap', '  if heap is empty:', '    time = time + done', '  else:', '    time = time + n + 1', 'return time'],
          added: [5, 6, 7, 8, 9, 10, 12, 13, 14, 15]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What happens for $n = 0$?',
          answer: 'Each round has one place. No waiting is needed, and the time is the number of tasks.',
          choices: [
            { text: 'The time is the number of tasks', why: 'Every round does exactly one task.', right: true },
            { text: 'The rounds have no place, and the loop never ends', why: 'The round has $n + 1 = 1$ place, because the test is `done <= n`.' },
            { text: 'The time is the number of different letters', why: 'Each task takes a unit, also those with the same letter.' }
          ],
          code: ['procedure leastTime(tasks, n):', '  count = empty map', '  for each c in tasks:', '    count[c] = count[c] + 1', '  heap = empty max-heap', '  for each (c, m) in count:', '    push m onto heap', '  time = 0', '  while heap is not empty:', '    done = 0', '    later = empty list', '    while done <= n and heap is not empty:', '      m = largest of heap', '      pop the largest from heap', '      done = done + 1', '      if m > 1:', '        append m - 1 to later', '    for each m in later:', '      push m onto heap', '    if heap is empty:', '      time = time + done', '    else:', '      time = time + n + 1', '  return time'],
          added: [0, 1, 2, 3, 4, 5, 6]
        }
      ],
      generateSteps({ tasks, n }) {
        const count = new Map();
        tasks.forEach((c) => count.set(c, (count.get(c) || 0) + 1));
        let heap = [...count].map(([c, m]) => ({ c, m }));
        const order = () => heap.sort((a, b) => b.m - a.m || (a.c < b.c ? -1 : 1));
        order();
        const line = [];
        const steps = [];
        let time = 0;
        let asks = 0;
        let round = 0;
        const push = (o, active = [], later = []) => steps.push({
          items: line.map((c, i) => ({ id: `t${i}`, val: c })),
          active,
          trays: [
            { label: 'heap: letter and tasks left', items: heap.map((h) => ({ id: `h${h.c}`, val: `${h.c} ${h.m}` })), active: [] },
            { label: 'back after this round', items: later.map((h) => ({ id: `l${h.c}`, val: `${h.c} ${h.m}` })), active: [] }
          ],
          ...o
        });
        push({ say: `Count the letters and put the counts into a heap. A round has ${n + 1} place${n ? 's' : ''}.`, vars: { n, time }, pseudoLine: [2, 3, 5, 6, 7], cppLine: [7, 8, 11, 12, 14] });
        while (heap.length) {
          round++;
          const later = [];
          const from = line.length;
          let done = 0;
          while (done <= n && heap.length) {
            const { c, m } = heap.shift();
            line.push(c);
            done++;
            if (m > 1) later.push({ c, m: m - 1 });
          }
          const mine = line.slice(from).map((_, i) => from + i);
          const over = heap.length + later.length === 0;
          push({ say: `Round ${round}: do ${line.slice(from).join(', ')}.`, vars: { n, time, done }, pseudoLine: [11, 12, 13, 14, 15, 16], cppLine: [18, 19, 20, 21, 22, 23] }, mine, later);
          const gap = n + 1 - done;
          if (gap && asks < 3) {
            asks++;
            push({
              say: `${done} of ${n + 1} places in this round are used, and the heap is empty for now.`,
              ask: { q: `${over ? 'No task is left' : `Still to do: ${later.map((h) => `${h.c} ${h.m === 1 ? 'once' : `${h.m} times`}`).join(', ')}`}. How much time does this round take?`, choices: [
                { text: `${n + 1}, with ${gap} of waiting`, why: over ? 'After the last task there is nothing to wait for.' : `${later[0].c} may come again only after ${n} units.`, right: !over },
                { text: `${done}, without waiting`, why: over ? 'All tasks are done, so the time stops here.' : `Then ${later[0].c} would come again too early.`, right: over },
                { text: `${n + 2}`, why: `A round never takes more than n + 1 = ${n + 1} units.` }
              ] },
              vars: { n, time, done }, pseudoLine: 19, cppLine: 29
            }, mine, later);
          }
          heap.push(...later);
          order();
          if (!over) for (let i = 0; i < gap; i++) line.push('–');
          time += over ? done : n + 1;
          push({ say: over ? `Nothing is left. The round took ${done}.` : gap ? `Wait ${gap} unit${gap === 1 ? '' : 's'}. The round took ${n + 1}.` : `The round is full. It took ${n + 1}.`, vars: { n, time, done }, pseudoLine: over ? [19, 20] : [17, 18, 21, 22], cppLine: over ? [29, 30] : [26, 27, 31, 32] }, mine);
        }
        push({ say: `The shortest total time is ${time}.`, vars: { n, time }, pseudoLine: 23, cppLine: 35, result: time });
        return steps;
      }
    },
    {
      id: 'frame',
      name: 'Count the places of the busiest letter',
      wasteful: 'The rounds build a full plan, but only its length is asked for. The most frequent letter alone decides it.',
      idea: 'If the busiest letter occurs `most` times, it makes `most - 1` full rounds of $n + 1$ units, and a last one with every letter that occurs just as often. If there are more tasks than places, no waiting is needed at all.',
      hasCallStack: false,
      pseudo: [
        'procedure leastTime(tasks, n):',
        '  count = empty map',
        '  for each c in tasks:',
        '    count[c] = count[c] + 1',
        '  most = 0',
        '  same = 0',
        '  for each (c, m) in count:',
        '    if m > most:',
        '      most = m',
        '      same = 1',
        '    else if m == most:',
        '      same = same + 1',
        '  frame = (most - 1) * (n + 1) + same',
        '  return max(frame, length of tasks)'
      ],
      cpp: [
        '#include <vector>',
        '#include <unordered_map>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int leastTime(vector<char> tasks, int n) {',
        '    unordered_map<char, int> count;',
        '    for (char c : tasks) {',
        '        count[c]++;',
        '    }',
        '    int most = 0;',
        '    int same = 0;',
        '    for (auto& [c, m] : count) {',
        '        if (m > most) {',
        '            most = m;',
        '            same = 1;',
        '        } else if (m == most) {',
        '            same++;',
        '        }',
        '    }',
        '    int frame = (most - 1) * (n + 1) + same;',
        '    return max(frame, static_cast<int>(tasks.size()));',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You must take the same medicine $3$ times, with $2$ days free in between each time. How many days does that take at least?',
          answer: '$7$: a day with it and two free days, twice, and then the last day.',
          choices: [
            { text: '$7$ days', why: '$3 + 3 + 1$. After the last time nothing has to follow.', right: true },
            { text: '$9$ days', why: 'That counts two free days after the last time as well.' },
            { text: '$5$ days', why: 'That leaves only one free day in between.' }
          ],
          code: ['the busiest letter alone needs a certain time; the others fill its gaps'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'The answer comes from a formula. What still needs a loop?',
          answer: 'Counting the letters and finding the largest count.',
          choices: [
            { text: 'Counting the letters and finding the largest count', why: 'After that, one line of arithmetic is enough.', right: true },
            { text: 'Going through the units of time', why: 'The plan itself is never built.' },
            { text: 'Trying out all orders', why: 'That would take far too long and is not needed.' }
          ],
          code: ['count each letter', 'for each count m: keep the largest one', 'work out the time from it'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Two letters both occur $3$ times, and nothing occurs more often. How long is the last round?',
          answer: '$2$ units: both letters have their third task in it.',
          choices: [
            { text: '$2$ units', why: 'Every letter with the largest count has one task there.', right: true },
            { text: '$1$ unit', why: 'The second letter has a third task as well.' },
            { text: '$n + 1$ units', why: 'The last round is not filled up with waiting.' }
          ],
          code: ['count each letter', 'for each count m:', '  keep the largest one, and how many letters have it', 'work out the time from both'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'The largest count is `most`, and `same` letters have it. What is the length of the frame?',
          answer: '`(most - 1) * (n + 1) + same`: full rounds, and then the last short one.',
          choices: [
            { text: '`(most - 1) * (n + 1) + same`', why: 'All rounds but the last are $n + 1$ long.', right: true },
            { text: '`most * (n + 1)`', why: 'That fills the last round with useless waiting.' },
            { text: '`most * n + same`', why: 'With $n = 2$ and $A, A, A$ this gives $7$, but with $n = 0$ it gives $1$ and not $3$.' }
          ],
          code: ['count each letter', 'most = 0', 'same = 0', 'for each (c, m) in count:', '  keep the largest in most, and how many have it in same', 'frame = (most - 1) * (n + 1) + same', 'return frame, unless there are more tasks than that'],
          added: [1, 2, 3, 4, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'There are $10$ tasks, but the frame has only $7$ places. What now?',
          answer: 'The time is $10$. The rounds get longer, so that all gaps are filled and the machine never waits.',
          choices: [
            { text: 'The time is $10$', why: 'Longer rounds only push equal letters further apart, which is allowed.', right: true },
            { text: 'The time is $7$', why: 'Ten tasks cannot be done in seven units.' },
            { text: 'The time is $17$', why: 'The frame already holds tasks. Nothing is added up.' }
          ],
          code: ['count each letter', 'most = 0', 'same = 0', 'for each (c, m) in count:', '  if m > most:', '    most = m', '    same = 1', '  else if m == most:', '    same = same + 1', 'frame = (most - 1) * (n + 1) + same', 'return max(frame, length of tasks)'],
          added: [4, 5, 6, 7, 8, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'All tasks have different letters. What does the formula give?',
          answer: '`most` is $1$, so the frame is just `same`, the number of tasks. No waiting.',
          choices: [
            { text: 'The number of tasks', why: '$(1 - 1) \\cdot (n + 1)$ is $0$, and all letters are counted in `same`.', right: true },
            { text: '$n + 1$', why: 'There is no full round when no letter comes twice.' },
            { text: '$0$', why: '`same` counts all the letters.' }
          ],
          code: ['procedure leastTime(tasks, n):', '  count = empty map', '  for each c in tasks:', '    count[c] = count[c] + 1', '  most = 0', '  same = 0', '  for each (c, m) in count:', '    if m > most:', '      most = m', '      same = 1', '    else if m == most:', '      same = same + 1', '  frame = (most - 1) * (n + 1) + same', '  return max(frame, length of tasks)'],
          added: [0, 1, 2, 3]
        }
      ],
      generateSteps({ tasks, n }) {
        const count = new Map();
        tasks.forEach((c) => count.set(c, (count.get(c) || 0) + 1));
        const list = [...count];
        const steps = [];
        let most = 0;
        let same = 0;
        const show = (o, active = [], rows = null) => steps.push({
          items: list.map(([c, m]) => ({ id: c, val: `${c} ${m}` })),
          active,
          ...(rows ? { grid: asTiles(rows) } : {}),
          ...o
        });
        show({ say: `Count the letters: ${list.map(([c, m]) => `${c} ${m}`).join(', ')}.`, vars: { n, most, same }, pseudoLine: [2, 3, 4, 5], cppLine: [7, 8, 10, 11] });
        list.forEach(([c, m], i) => {
          const more = m > most;
          const tie = m === most;
          if (more) { most = m; same = 1; } else if (tie) same++;
          show({ say: more ? `${c} occurs ${m === 1 ? 'once' : `${m} times`}, more than any before.` : tie ? `${c} occurs just as often. That makes ${same} letters.` : `${c} occurs less often.`, vars: { n, most, same }, pseudoLine: more ? [7, 8, 9] : tie ? [7, 10, 11] : [7, 10], cppLine: more ? [13, 14, 15] : tie ? [13, 16, 17] : [13, 16] }, [i]);
        });
        const tops = list.filter(([, m]) => m === most).map(([c]) => c);
        const rows = Array.from({ length: most }, (_, r) => Array.from({ length: r < most - 1 ? Math.max(n + 1, same) : same }, (_, k) => tops[k] ?? '·'));
        const grid = { rows, done: rows.flatMap((row, r) => row.map((x, k) => [r, k]).filter(([, k]) => k < same)) };
        const frame = (most - 1) * (n + 1) + same;
        if (n > 0 && most > 1) {
          show({
            say: `The largest count is ${most}, and ${same === 1 ? 'one letter has' : `${same} letters have`} it.`,
            ask: { q: `${tops[0]} occurs ${most} times, and n = ${n}. How much time do the ${tops[0]} tasks need at least, from the first to the last?`, choices: [
              { text: `${(most - 1) * (n + 1) + 1}`, why: `${most - 1} time${most === 2 ? '' : 's'} a round of ${n + 1}, and then the last ${tops[0]}.`, right: true },
              { text: `${most * (n + 1)}`, why: `That includes waiting after the last ${tops[0]}, which is not needed.` },
              { text: `${most}`, why: `That leaves no room between them.` }
            ] },
            vars: { n, most, same }, pseudoLine: 12, cppLine: 20
          });
        }
        show({ say: most > 1 && same <= n + 1 ? `Each row is a round of ${n + 1}, only the last one is shorter. That makes ${most - 1} · ${n + 1} + ${same} = ${frame} places. A dot is a place for other letters.` : `The formula gives ${most - 1} · ${n + 1} + ${same} = ${frame}.`, vars: { n, most, same, frame }, pseudoLine: 12, cppLine: 20 }, [], grid);
        const answer = Math.max(frame, tasks.length);
        show({ say: frame >= tasks.length ? `There are ${tasks.length} tasks, and all fit into the ${frame} places. The time is ${answer}.` : `There are ${tasks.length} tasks, more than ${frame} places. The rounds get longer, and nobody waits. The time is ${answer}.`, vars: { n, most, same, frame }, pseudoLine: 13, cppLine: 21, result: answer }, [], grid);
        return steps;
      }
    }
  ],
  slips: [
    'Waiting after the very last task.',
    'Making a round $n$ long and not $n + 1$.',
    'Forgetting that there can be more tasks than places in the frame.'
  ],
  quiz: [
    {
      q: 'The tasks are $A, A, A, B, B, B$ and $n = 2$. How long does it take?',
      choices: [
        { text: '$8$', why: 'A B – A B – A B: two rounds of three, and then two.', right: true },
        { text: '$6$', why: 'Without waiting, A would come again after only one other task.' },
        { text: '$9$', why: 'The last round needs no waiting.' }
      ]
    },
    {
      q: 'The tasks are $A, A, B, C, D, E$ and $n = 2$. How long does it take?',
      choices: [
        { text: '$6$', why: 'The frame has only 4 places, but there are 6 tasks.', right: true },
        { text: '$4$', why: 'That is the frame. Six tasks do not fit into it.' },
        { text: '$7$', why: 'There are enough other letters, so nobody waits.' }
      ]
    },
    {
      q: 'Why does the heap hold counts and not letters?',
      choices: [
        { text: 'Only how many are left matters for the time', why: 'Two letters with the same count are interchangeable.', right: true },
        { text: 'Letters cannot be put into a heap', why: 'They can, but their order would be the alphabet.' },
        { text: 'The counts are never changed', why: 'They drop by one each time a task is done.' }
      ]
    }
  ],
  cost: {
    time: '$O(m)$',
    timeExplain: 'For $m$ tasks: count the letters, then look at each count once. The rounds with a heap take $O(m \\log k)$ for $k$ different letters, which is also quick, because $k$ is at most $26$.',
    space: '$O(1)$',
    spaceExplain: 'There are at most $26$ counts.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/task-scheduler',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/heaps-and-priority-queues/task-scheduler'
  }
};
