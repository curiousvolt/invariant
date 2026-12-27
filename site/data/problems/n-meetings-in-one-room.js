export default {
  slug: 'n-meetings-in-one-room',
  topic: 'greedy',
  title: 'N meetings in one room',
  summary: 'Each meeting has a start and an end time, and there is one room. Find the largest number of meetings that can be held. A meeting may only start strictly after the one before it has ended.',
  defaultInput: { start: [1, 3, 0, 5, 8, 5], end: [9, 4, 6, 7, 9, 9] },
  extraInputs: [{ start: [2], end: [5] }, { start: [1, 4, 7], end: [4, 7, 9] }, { start: [1, 1, 1], end: [2, 3, 4] }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 2);
    const start = Array.from({ length: n }, () => Math.floor(Math.random() * 12));
    return { start, end: start.map((s) => s + 1 + Math.floor(Math.random() * 6)) };
  },
  expected({ start, end }) {
    const n = start.length;
    let best = 0;
    for (let m = 0; m < 1 << n; m++) {
      const picked = start.map((_, i) => i).filter((i) => (m >> i) & 1);
      const free = picked.every((i) => picked.every((j) => i === j || start[i] > end[j] || start[j] > end[i]));
      if (free) best = Math.max(best, picked.length);
    }
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& s, const vector<int>& e) {',
    '    int n = s.size(), best = 0;',
    '    for (int m = 0; m < (1 << n); ++m) {',
    '      bool ok = true;',
    '      for (int i = 0; i < n && ok; ++i) for (int j = i + 1; j < n && ok; ++j)',
    '        if ((m >> i & 1) && (m >> j & 1) && !(s[i] > e[j] || s[j] > e[i])) ok = false;',
    '      if (ok) best = max(best, __builtin_popcount(m));',
    '    }',
    '    return best;',
    '  };',
    '  vector<pair<vector<int>, vector<int>>> fixed = {{{}, {}}, {{1}, {2}}, {{1, 3, 0, 5, 8, 5}, {2, 4, 6, 7, 9, 9}}, {{1, 4}, {4, 6}}, {{1, 1}, {2, 2}}, {{1, 5, 7}, {6, 8, 10}}};',
    '  for (auto& f : fixed) if (mostMeetings(f.first, f.second) != ref(f.first, f.second)) return 1;',
    '  for (int t = 0; t < 200; ++t) {',
    '    int n = rand() % 10;',
    '    vector<int> s(n), e(n);',
    '    for (int i = 0; i < n; ++i) { s[i] = rand() % 25; e[i] = s[i] + 1 + rand() % 9; }',
    '    if (mostMeetings(s, e) != ref(s, e)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Three rules sound sensible and two of them are wrong. Learn how to tell them apart in a minute.',
    uses: [
      { title: 'One court, many bookings', detail: 'Accept as many bookings of a tennis court as you can, when each has a fixed time.' },
      { title: 'One telescope', detail: 'Many people want fixed time slots on the same telescope. How many can be served in one night?' }
    ]
  },
  story: {
    title: 'The swap that proves it',
    text: 'Take any best plan and look at its first meeting. Swap it for the meeting that ends earliest of all. The new one ends no later, so it cannot get in the way of the second meeting. The plan has just as many meetings as before. So there is always a best plan that begins with the earliest end, and the same argument works again for what is left.'
  },
  guessFirst: {
    question: 'The meetings are $1$ to $10$, $2$ to $3$ and $4$ to $5$. Someone always takes the meeting that starts first. How many meetings do they get, and how many are possible?',
    choices: ['$2$, and $2$ are possible', '$1$, and $3$ are possible', '$1$, and $2$ are possible'],
    correctIndex: 2,
    explanation: 'The meeting from $1$ to $10$ starts first and blocks the room all day. Leaving it out makes room for the two short ones.'
  },
  onlyOneNote: 'You could try every selection of meetings, but $30$ meetings already have about a billion selections. The one rule below makes that unnecessary.',
  approaches: [
    {
      id: 'earliest-end',
      name: 'Earliest end first',
      wasteful: null,
      idea: 'Sort the meetings by their end time. Walk through them and take each one that starts after the last taken meeting has ended.',
      hasCallStack: false,
      pseudo: [
        'meetings = empty list',
        'for i from 0 to n - 1:',
        '  append [end[i], start[i]] to meetings',
        'sort meetings',
        'count = 0',
        'lastEnd = -1',
        'for each m in meetings:',
        '  if m[1] > lastEnd:',
        '    count = count + 1',
        '    lastEnd = m[0]',
        'return count'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int mostMeetings(const vector<int>& start, const vector<int>& end) {',
        '    int n = static_cast<int>(start.size());',
        '    vector<pair<int, int>> meetings;',
        '    for (int i = 0; i < n; ++i) {',
        '        meetings.push_back({end[i], start[i]});',
        '    }',
        '    sort(meetings.begin(), meetings.end());',
        '    int count = 0;',
        '    int lastEnd = -1;',
        '    for (auto& m : meetings) {',
        '        if (m.second > lastEnd) {',
        '            count++;',
        '            lastEnd = m.first;',
        '        }',
        '    }',
        '    return count;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'The room is free. Which meeting do you take first to keep the most room for others?',
          answer: 'The one that ends earliest.',
          choices: [
            { text: 'The one that ends earliest', why: 'It gives the room back as soon as possible.', right: true },
            { text: 'The one that starts earliest', why: 'It may last all day.' },
            { text: 'The shortest one', why: 'It may lie across two others: $1$ to $5$, $4$ to $7$, $6$ to $10$. Taking the middle one costs both neighbours.' }
          ],
          code: ['always take the meeting that ends earliest among those that still fit'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'After sorting by end time, how often do you walk through the meetings?',
          answer: 'Once. Each meeting is either taken or skipped for good.',
          choices: [
            { text: 'Once', why: 'A meeting that does not fit now will not fit later either.', right: true },
            { text: 'Once for every meeting taken', why: 'The next candidate is always further along in the sorted list.' },
            { text: 'Once for each hour', why: 'Only the meetings matter, not the hours in between.' }
          ],
          code: ['sort meetings by end time', 'for each m in meetings:', '  take it if it fits'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The last meeting taken ends at $4$. Which of its facts do you need for the next decision?',
          answer: 'Only its end, $4$.',
          choices: [
            { text: 'Its end', why: 'The room is busy until then, and free afterwards.', right: true },
            { text: 'Its start', why: 'That time is over.' },
            { text: 'Its length', why: 'It does not say when the room is free.' }
          ],
          code: ['sort meetings by end time', 'for each m in meetings:', '  compare the start of m with lastEnd', '  if it fits: take it and remember its end'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Starts and ends come in two separate lists. What goes wrong if you sort only the list of ends?',
          answer: 'Each end loses its start. So put them together in pairs first, with the end in front.',
          choices: [
            { text: 'Ends and starts no longer belong together', why: 'A pair travels as one when it is sorted.', right: true },
            { text: 'Nothing, the starts are sorted later', why: 'Sorting them separately mixes up the meetings.' },
            { text: 'The list gets longer', why: 'Sorting only changes the order.' }
          ],
          code: ['meetings = empty list', 'for i from 0 to n - 1:', '  append [end[i], start[i]] to meetings', 'sort meetings', 'count = 0', 'lastEnd = -1', 'for each m in meetings:', '  compare its start, m[1], with lastEnd', '  if it fits: take it and remember its end'],
          added: [0, 1, 2, 3, 4, 5, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'The last meeting ended at $4$ and the next one starts at $4$. The task says "strictly after". Do you take it?',
          answer: 'You skip it. $4$ is not larger than $4$, so the test is `>` and not `>=`.',
          choices: [
            { text: 'Skip it, the test is `>`', why: 'It would have to start later than $4$.', right: true },
            { text: 'Take it, the test is `>=`', why: 'That belongs to a version of the task in which meetings may touch.' },
            { text: 'Take it, but do not count it', why: 'A meeting that is held counts.' }
          ],
          code: ['meetings = empty list', 'for i from 0 to n - 1:', '  append [end[i], start[i]] to meetings', 'sort meetings', 'count = 0', 'lastEnd = -1', 'for each m in meetings:', '  if m[1] > lastEnd:', '    count = count + 1', '    lastEnd = m[0]'],
          added: [7, 8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'A meeting starts at time $0$. Why does `lastEnd` begin at $-1$?',
          answer: 'So that the first meeting always fits, even one that starts at $0$.',
          choices: [
            { text: 'So that a meeting at time $0$ fits', why: '$0 > -1$ is true, but $0 > 0$ is not.', right: true },
            { text: 'Because the count begins at $-1$', why: 'The count begins at $0$.' },
            { text: 'It could be $0$ just as well', why: 'Then a meeting that starts at $0$ would be refused.' }
          ],
          code: ['meetings = empty list', 'for i from 0 to n - 1:', '  append [end[i], start[i]] to meetings', 'sort meetings', 'count = 0', 'lastEnd = -1', 'for each m in meetings:', '  if m[1] > lastEnd:', '    count = count + 1', '    lastEnd = m[0]', 'return count'],
          added: [10]
        }
      ],
      generateSteps({ start, end }) {
        const arr = start.map((s, id) => ({ id, s, e: end[id], val: `${s}-${end[id]}` }));
        const steps = [];
        const taken = [];
        const push = (o) => steps.push({
          items: arr.map(({ id, val }) => ({ id, val })),
          trays: [{ label: 'taken', items: taken.map((i) => ({ id: `t${arr[i].id}`, val: arr[i].val })), active: [] }],
          ...o
        });
        push({ say: 'Each tile is a meeting, written as start-end. Pair every start with its end.', vars: { n: arr.length }, pseudoLine: [0, 1, 2], cppLine: [6, 7, 8] });
        arr.sort((a, b) => a.e - b.e || a.s - b.s);
        push({ say: 'Sort by the end time. The room is free.', vars: { count: 0, lastEnd: -1 }, pseudoLine: [3, 4, 5], cppLine: [10, 11, 12] });
        let last = -1;
        let asks = 0;
        const seen = [];
        arr.forEach((m, i) => {
          const fits = m.s > last;
          if (i > 0 && asks < 3) {
            asks++;
            push({
              say: `The last meeting taken ends at ${last}. The next one is ${m.val}.`,
              ask: {
                q: `The room is busy until ${last}. The next meeting runs from ${m.s} to ${m.e}. What do you do?`,
                choices: [
                  { text: 'Take it', why: fits ? `${m.s} is after ${last}.` : m.s === last ? `It starts at ${last}, but it must start after that.` : `It starts at ${m.s}, before the room is free.`, right: fits },
                  { text: 'Skip it', why: fits ? 'It fits, and no later meeting ends earlier.' : `${m.s} is not after ${last}.`, right: !fits },
                  { text: 'Take it and give up the last one', why: 'The last one ends no later than this one, so the swap gains nothing.' }
                ]
              },
              vars: { count: taken.length, lastEnd: last }, pseudoLine: 7, cppLine: 14, active: [i], found: [...taken], sorted: [...seen], pointers: { m: i }
            });
          }
          if (fits) {
            taken.push(i);
            last = m.e;
          }
          seen.push(i);
          push({ say: fits ? `${m.s} is after the last end. Take ${m.val}. The room is now busy until ${last}.` : `${m.s} is not after ${last}. Skip ${m.val}.`, vars: { count: taken.length, lastEnd: last }, pseudoLine: fits ? [7, 8, 9] : 7, cppLine: fits ? [14, 15, 16] : 14, active: [i], compare: [i], found: [...taken], sorted: [...seen], pointers: { m: i } });
        });
        push({ say: `${taken.length} meeting${taken.length === 1 ? '' : 's'} can be held.`, vars: { count: taken.length }, pseudoLine: 10, cppLine: 19, found: [...taken], sorted: [...seen], result: taken.length });
        return steps;
      }
    }
  ],
  slips: [
    'Sorting by start time or by length. Both rules have small counterexamples.',
    'Sorting the two lists separately, so starts and ends no longer match.',
    'Using `>=` when meetings may not touch. Read that detail in the task every time.'
  ],
  quiz: [
    {
      q: 'The meetings are $1$ to $4$ and $4$ to $6$. How many can be held under the rule of this task?',
      choices: [
        { text: '$1$', why: 'The second starts at 4, not after 4.', right: true },
        { text: '$2$', why: 'That would be right if meetings were allowed to touch.' },
        { text: '$0$', why: 'One meeting alone always fits.' }
      ]
    },
    {
      q: 'Three meetings all end at $9$. How many of them can you take at most?',
      choices: [
        { text: '$1$', why: 'After the first one, the next would have to start after 9, but it ends at 9.', right: true },
        { text: '$3$', why: 'They would all be in the room just before 9.' },
        { text: '$2$', why: 'Any two of them overlap just before 9.' }
      ]
    },
    {
      q: 'You want to know how many meetings must be refused. What do you compute?',
      choices: [
        { text: 'All meetings minus the largest number that can be held', why: 'Holding as many as possible means refusing as few as possible.', right: true },
        { text: 'The number of meetings that overlap with some other', why: 'One of two overlapping meetings can still be held.' },
        { text: 'The number of meetings with the same end', why: 'Meetings with different ends can clash too.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log n)$',
    timeExplain: 'Sorting $n$ meetings takes the most time. The walk afterwards looks at each once.',
    space: '$O(n)$',
    spaceExplain: 'The list of pairs holds every meeting once.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/n-meetings-in-one-room',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/greedy/n-meetings-in-one-room'
  }
};
