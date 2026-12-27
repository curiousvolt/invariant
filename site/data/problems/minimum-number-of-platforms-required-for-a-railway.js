export default {
  slug: 'minimum-number-of-platforms-required-for-a-railway',
  topic: 'greedy',
  title: 'Minimum number of platforms required for a railway',
  summary: 'You know when each train arrives and leaves. Find the fewest platforms with which no train has to wait. A train that arrives at the very moment another leaves needs its own platform.',
  defaultInput: { arrive: [900, 940, 950, 1100, 1500], leave: [910, 1200, 1120, 1130, 1900] },
  extraInputs: [{ arrive: [800], leave: [815] }, { arrive: [900, 1000], leave: [1000, 1100] }, { arrive: [900, 900, 900], leave: [905, 910, 920] }],
  makeInput() {
    const n = 4 + Math.floor(Math.random() * 3);
    const t = (m) => Math.floor(m / 60) * 100 + (m % 60);
    const from = Array.from({ length: n }, () => 480 + 10 * Math.floor(Math.random() * 30));
    return { arrive: from.map(t), leave: from.map((m) => t(m + 10 * (1 + Math.floor(Math.random() * 12)))) };
  },
  expected({ arrive, leave }) {
    let best = 0;
    for (const t of arrive) best = Math.max(best, arrive.filter((a, i) => a <= t && leave[i] >= t).length);
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a, const vector<int>& d) {',
    '    int best = 0, n = a.size();',
    '    for (int t = 0; t < 2400; ++t) { int c = 0; for (int i = 0; i < n; ++i) c += a[i] <= t && t <= d[i]; best = max(best, c); }',
    '    return best;',
    '  };',
    '  vector<pair<vector<int>, vector<int>>> fixed = {{{}, {}}, {{900}, {910}}, {{900, 940, 950, 1100, 1500, 1800}, {910, 1200, 1120, 1130, 1900, 2000}}, {{900, 1000}, {1000, 1100}}, {{900, 1100, 1235}, {1000, 1200, 1240}}, {{5, 5, 5}, {6, 7, 8}}};',
    '  for (auto& f : fixed) if (fewestPlatforms(f.first, f.second) != ref(f.first, f.second)) return 1;',
    '  for (int t = 0; t < 200; ++t) {',
    '    int n = rand() % 15;',
    '    vector<int> a(n), d(n);',
    '    for (int i = 0; i < n; ++i) { a[i] = rand() % 100; d[i] = a[i] + 1 + rand() % 30; }',
    '    if (fewestPlatforms(a, d) != ref(a, d)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You do not need to know which train leaves. You only need to know that one does.',
    uses: [
      { title: 'How many at the same time', detail: 'The busiest moment of a car park, a call centre or a swimming pool, found from the times when people come and go.' },
      { title: 'Rooms for meetings', detail: 'The fewest rooms for a list of fixed meetings is the largest number of meetings at one moment.' }
    ]
  },
  story: {
    title: 'Sorting the two lists apart, on purpose',
    text: 'In "N meetings in one room" it was a mistake to separate starts from ends. Here it is the trick. To count trains in the station, you only need to know at each moment whether one comes or one goes. Which train it is makes no difference to the count. So the arrivals can be sorted on their own, and the departures too.'
  },
  guessFirst: {
    question: 'In one day $50$ trains stop at a station. How many platforms are needed at most, and how many at least?',
    choices: [
      '$50$ at most and $25$ at least',
      'Always $50$',
      '$50$ at most and $1$ at least'
    ],
    correctIndex: 2,
    explanation: 'If all are there at once, each needs a platform. If each has left before the next one comes, a single platform is enough. Only the busiest moment counts, not the number of trains.'
  },
  onlyOneNote: 'You could count, for each arrival, how many trains are in the station at that moment. That is right but takes $n^2$ steps. Walking through both sorted lists does it in one pass.',
  approaches: [
    {
      id: 'two-sorted-lists',
      name: 'Walk through arrivals and departures',
      wasteful: null,
      idea: 'Sort the arrivals and the departures separately. Always take whichever comes next: an arrival adds a train, a departure removes one. The largest count is the answer.',
      hasCallStack: false,
      pseudo: [
        'sort arrive',
        'sort leave',
        'i = 0',
        'j = 0',
        'now = 0',
        'best = 0',
        'while i < length of arrive:',
        '  if arrive[i] <= leave[j]:',
        '    now = now + 1',
        '    best = max(best, now)',
        '    i = i + 1',
        '  else:',
        '    now = now - 1',
        '    j = j + 1',
        'return best'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int fewestPlatforms(vector<int> arrive, vector<int> leave) {',
        '    sort(arrive.begin(), arrive.end());',
        '    sort(leave.begin(), leave.end());',
        '    int n = static_cast<int>(arrive.size());',
        '    int i = 0;',
        '    int j = 0;',
        '    int now = 0;',
        '    int best = 0;',
        '    while (i < n) {',
        '        if (arrive[i] <= leave[j]) {',
        '            now++;',
        '            best = max(best, now);',
        '            i++;',
        '        } else {',
        '            now--;',
        '            j++;',
        '        }',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You stand at the station with a counter in your hand. How do you find the number of platforms needed?',
          answer: 'Count up when a train comes, count down when one leaves, and remember the highest number.',
          choices: [
            { text: 'Count trains in and out, and remember the highest number', why: 'At the busiest moment every train there needs its own platform.', right: true },
            { text: 'Count all the trains of the day', why: 'A platform can be used again once its train has left.' },
            { text: 'Count how many trains arrive in the busiest hour', why: 'Some of them may have left before the others come.' }
          ],
          code: ['count +1 for each arrival and -1 for each departure, in order of time; keep the highest count'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'There are two sorted lists. What is the next thing that happens at the station?',
          answer: 'The earlier of the next arrival and the next departure.',
          choices: [
            { text: 'The earlier of the next arrival and the next departure', why: 'This way all events come in order of time.', right: true },
            { text: 'First all arrivals, then all departures', why: 'Then every train would seem to be there at once.' },
            { text: 'An arrival and its own departure', why: 'Other trains come and go in between.' }
          ],
          code: ['sort arrive', 'sort leave', 'while trains are still to come:', '  take the next event, an arrival or a departure'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The next event is an arrival. What do you do?',
          answer: 'Add one to the count, compare it with the best, and move on in the list of arrivals.',
          choices: [
            { text: 'Count up, compare with the best, go on to the next arrival', why: 'The count can only reach a new high at an arrival.', right: true },
            { text: 'Count up and go on in both lists', why: 'The departure has not happened yet.' },
            { text: 'Look for a free platform', why: 'You need only the number, not which platform it is.' }
          ],
          code: ['sort arrive', 'sort leave', 'while trains are still to come:', '  if the next event is an arrival:', '    now = now + 1', '    best = max(best, now)', '  else:', '    now = now - 1'],
          added: [3, 4, 5, 6, 7]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which variables do you need?',
          answer: 'A position in each list, the trains there now, and the highest count so far.',
          choices: [
            { text: 'A place in each list, the count now and the highest count', why: 'The two places say what comes next, and the counts give the answer.', right: true },
            { text: 'Which train is on which platform', why: 'The task asks only how many platforms are needed.' },
            { text: 'The current time', why: 'The two places in the sorted lists already keep the order.' }
          ],
          code: ['sort arrive', 'sort leave', 'i = 0', 'j = 0', 'now = 0', 'best = 0', 'while trains are still to come:', '  if the next event is an arrival:', '    now = now + 1', '    best = max(best, now)', '    i = i + 1', '  else:', '    now = now - 1', '    j = j + 1'],
          added: [2, 3, 4, 5, 10, 13]
        },
        {
          label: '5. The decision (condition)',
          question: 'A train arrives at $10{:}00$ and another leaves at $10{:}00$. Which one do you count first?',
          answer: 'The arrival. The task says that they cannot share a platform, so for a moment both are there. That is the `<=`.',
          choices: [
            { text: 'The arrival', why: 'Both trains are in the station at that moment.', right: true },
            { text: 'The departure', why: 'Then one platform would seem enough for the two.' },
            { text: 'It does not matter', why: 'It decides whether the count goes up by one more.' }
          ],
          code: ['sort arrive', 'sort leave', 'i = 0', 'j = 0', 'now = 0', 'best = 0', 'while trains are still to come:', '  if arrive[i] <= leave[j]:', '    now = now + 1', '    best = max(best, now)', '    i = i + 1', '  else:', '    now = now - 1', '    j = j + 1'],
          added: [7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'All trains have arrived, but some have not left. May you stop?',
          answer: 'You may. From now on the count only goes down, so no new high can come.',
          choices: [
            { text: 'Stop, the count can only go down', why: 'Only arrivals raise it, and there are none left.', right: true },
            { text: 'Go on until all have left', why: 'It does no harm, but it cannot change the answer.' },
            { text: 'Add the remaining trains to the count', why: 'They have been counted since they arrived.' }
          ],
          code: ['sort arrive', 'sort leave', 'i = 0', 'j = 0', 'now = 0', 'best = 0', 'while i < length of arrive:', '  if arrive[i] <= leave[j]:', '    now = now + 1', '    best = max(best, now)', '    i = i + 1', '  else:', '    now = now - 1', '    j = j + 1', 'return best'],
          added: [6, 14]
        }
      ],
      generateSteps({ arrive, leave }) {
        const a = arrive.map((val, id) => ({ id, val }));
        const d = leave.map((val, id) => ({ id: `d${id}`, val }));
        const n = a.length;
        const steps = [];
        const clock = (t) => `${Math.floor(t / 100)}:${String(t % 100).padStart(2, '0')}`;
        let i = 0;
        let j = 0;
        let now = 0;
        let best = 0;
        const push = ({ hot = [], ...o }) => steps.push({
          items: a.map((it) => ({ ...it })),
          trays: [
            { label: 'leave', items: d.map((it) => ({ ...it })), active: hot },
            { label: 'trains there now', items: Array.from({ length: now }, (_, k) => ({ id: `t${k}`, val: k + 1 })), active: [] }
          ],
          sorted: Array.from({ length: i }, (_, k) => k),
          ...o
        });
        push({ say: 'The top row holds the arrivals and the row below the departures. 940 means 9:40.', vars: { now, best }, pseudoLine: -1, cppLine: 4 });
        a.sort((x, y) => x.val - y.val);
        d.sort((x, y) => x.val - y.val);
        push({ say: 'Sort each row by itself. Which train an entry belongs to no longer matters.', vars: { now, best }, pseudoLine: [0, 1, 2, 3, 4, 5], cppLine: [5, 6, 8, 9, 10, 11] });
        let asks = 0;
        while (i < n) {
          const x = a[i].val;
          const y = d[j].val;
          const comes = x <= y;
          if (i > 0 && asks < 3) {
            asks++;
            push({
              hot: [j],
              say: `The next arrival is at ${clock(x)}, the next departure at ${clock(y)}.`,
              ask: {
                q: `Now there ${now === 1 ? 'is 1 train' : `are ${now} trains`}. The next arrival is at ${clock(x)} and the next departure at ${clock(y)}. How many are there after the next event?`,
                choices: [
                  { text: `${now + 1}`, why: comes ? (x === y ? 'At the same moment the arrival is counted first.' : 'The arrival comes first.') : 'The departure comes first.', right: comes },
                  { text: `${now - 1}`, why: comes ? 'The departure comes later.' : 'A train leaves before the next one comes.', right: !comes },
                  { text: `${now}`, why: 'Every event changes the count by one.' }
                ]
              },
              vars: { i, j, now, best }, pseudoLine: 7, cppLine: 13, active: [i], pointers: { i }
            });
          }
          if (comes) {
            now++;
            const high = now > best;
            best = Math.max(best, now);
            i++;
            push({ hot: [j], say: `A train arrives at ${clock(x)}. There ${now === 1 ? 'is 1 train' : `are ${now} trains`}${high ? ', a new high' : ''}.`, vars: { i, j, now, best }, pseudoLine: [7, 8, 9, 10], cppLine: [13, 14, 15, 16], active: [i - 1], compare: [i - 1] });
          } else {
            now--;
            j++;
            push({ hot: [j - 1], say: `A train leaves at ${clock(y)}, before the next arrival. There ${now === 1 ? 'is 1 train' : `are ${now} trains`}.`, vars: { i, j, now, best }, pseudoLine: [11, 12, 13], cppLine: [17, 18, 19], active: [i], compare: [i] });
          }
        }
        push({ say: `All trains have arrived. The highest count was ${best}, so ${best} platform${best === 1 ? ' is' : 's are'} needed.`, vars: { best }, pseudoLine: 14, cppLine: 22, result: best });
        return steps;
      }
    }
  ],
  slips: [
    'Counting the departure first when both times are equal.',
    'Moving on in both lists at once.',
    'Working with the pairs sorted by arrival only. You then have to search for the next departure every time.'
  ],
  quiz: [
    {
      q: 'One train stays from $9{:}00$ to $10{:}00$, another from $10{:}00$ to $11{:}00$. How many platforms are needed under the rule of this task?',
      choices: [
        { text: '$2$', why: 'At 10:00 both are in the station.', right: true },
        { text: '$1$', why: 'That would need a rule that lets them swap in the same moment.' },
        { text: '$0$', why: 'Any train needs a platform.' }
      ]
    },
    {
      q: 'Why can `j` never run past the end of the departures while trains are still arriving?',
      choices: [
        { text: 'A train cannot leave before it has arrived', why: 'If there were as many departures as trains so far, the next arrival still has its own departure ahead.', right: true },
        { text: 'The two lists are sorted', why: 'Sorting alone does not stop it. The times must also make sense.' },
        { text: 'The loop checks `j`', why: 'It checks only `i`.' }
      ]
    },
    {
      q: 'Every train now stays twice as long. What happens to the number of platforms?',
      choices: [
        { text: 'It stays the same or goes up', why: 'More trains can be there at once, never fewer.', right: true },
        { text: 'It doubles', why: 'If the trains are far apart, one platform may still do.' },
        { text: 'It goes down', why: 'Longer stops cannot make the station emptier.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log n)$',
    timeExplain: 'Sorting both lists takes the most time. The walk has at most $2n$ events.',
    space: '$O(n)$',
    spaceExplain: 'The code sorts its own copies of the two lists. The walk itself keeps four numbers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/minimum-number-of-platforms-required-for-a-railway',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/greedy/minimum-platforms-required-for-a-railway-station'
  }
};
