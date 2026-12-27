// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'minimum-days-to-make-m-bouquets',
  topic: 'binary-search',
  title: 'Minimum days to make M bouquets',
  summary: 'Each flower opens on a given day. A bouquet needs $k$ open flowers that stand next to each other, and you want $m$ bouquets. Find the first day on which that is possible, or $-1$ if it never is.',
  defaultInput: { days: [4, 9, 4, 6, 12, 3, 5], m: 2, k: 2 },
  extraInputs: [{ days: [1, 10, 3], m: 2, k: 2 }, { days: [7], m: 1, k: 1 }, { days: [5, 5, 5, 5], m: 1, k: 4 }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 4);
    return { days: Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 12)), m: 1 + Math.floor(Math.random() * 3), k: 1 + Math.floor(Math.random() * 3) };
  },
  expected({ days, m, k }) {
    for (const day of [...new Set(days)].sort((a, b) => a - b)) {
      const runs = days.map((d) => (d <= day ? 'o' : ' ')).join('').split(' ');
      if (runs.reduce((t, r) => t + Math.floor(r.length / k), 0) >= m) return day;
    }
    return -1;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a, int m, int k) {',
    '    for (int day = 1; day <= 60; ++day) {',
    '      int made = 0, i = 0, n = a.size();',
    '      while (i + k <= n) { bool ok = true; for (int j = i; j < i + k; ++j) if (a[j] > day) ok = false; if (ok) { ++made; i += k; } else ++i; }',
    '      if (made >= m) return day;',
    '    }',
    '    return -1;',
    '  };',
    '  if (firstDay({1, 10, 3, 10, 2}, 3, 1) != 3) return 1;',
    '  if (firstDay({1, 10, 3, 10, 2}, 3, 2) != -1) return 1;',
    '  if (firstDay({7, 7, 7, 7, 12, 7, 7}, 2, 3) != 12) return 1;',
    '  if (firstDay({1000000000, 1000000000}, 1, 1) != 1000000000) return 1;',
    '  if (firstDay({1, 2}, 100000, 100000) != -1) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<int> a(1 + rand() % 12);',
    '    for (int& x : a) x = 1 + rand() % 40;',
    '    int m = 1 + rand() % 4, k = 1 + rand() % 4;',
    '    if (firstDay(a, m, k) != ref(a, m, k)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Wait longer and more flowers are open. Nothing ever closes again. That simple fact lets you find the first good day in a handful of checks.',
    uses: [
      { title: 'When is enough ready?', detail: 'Parts of a machine arrive on different days. The first day on which enough neighbouring parts are there can be found the same way.' },
      { title: 'The water level', detail: 'Rising water reaches more and more fields. Ask for the first level at which some condition holds, and halve the levels.' }
    ]
  },
  story: {
    title: 'Days as a list of yes and no',
    text: 'Imagine asking the garden every day: "Are there $m$ bouquets now?" It says no, no, no, and from some day on always yes, because an open flower stays open. You do not have to ask every day. Ask in the middle, and one answer covers half of the calendar.'
  },
  guessFirst: {
    question: 'The open flowers (o) look like this: `o o o x o`. How many bouquets of $2$ neighbours can you make?',
    choices: ['$1$', '$2$', '$4$'],
    correctIndex: 0,
    explanation: 'The first three give one pair, and one flower is left over. The last one stands alone behind the closed flower. So only $1$, although $4$ flowers are open.'
  },
  onlyOneNote: 'Testing each day in turn finds the same day, only slowly. The idea worth learning is the test for one day together with halving the days.',
  approaches: [
    {
      id: 'search-day',
      name: 'Binary search on the day',
      wasteful: null,
      idea: 'For one day it is easy to count the bouquets: walk along the row and count open neighbours. More days never mean fewer bouquets, so halve the days.',
      hasCallStack: false,
      pseudo: [
        'procedure bouquets(days, k, day):',
        '  made = 0',
        '  run = 0',
        '  for each d in days:',
        '    if d <= day:',
        '      run = run + 1',
        '      if run == k:',
        '        made = made + 1',
        '        run = 0',
        '    else:',
        '      run = 0',
        '  return made',
        'procedure firstDay(days, m, k):',
        '  if m * k > length of days:',
        '    return -1',
        '  low = min(days)',
        '  high = max(days)',
        '  while low < high:',
        '    mid = low + (high - low) / 2',
        '    if bouquets(days, k, mid) >= m:',
        '      high = mid',
        '    else:',
        '      low = mid + 1',
        '  return low'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int bouquets(const vector<int>& days, int k, int day) {',
        '    int made = 0;',
        '    int run = 0;',
        '    for (int d : days) {',
        '        if (d <= day) {',
        '            run++;',
        '            if (run == k) {',
        '                made++;',
        '                run = 0;',
        '            }',
        '        } else {',
        '            run = 0;',
        '        }',
        '    }',
        '    return made;',
        '}',
        '',
        'int firstDay(const vector<int>& days, int m, int k) {',
        '    if ((long long) m * k > (long long) days.size()) {',
        '        return -1;',
        '    }',
        '    int low = days[0];',
        '    int high = days[0];',
        '    for (int d : days) {',
        '        low = min(low, d);',
        '        high = max(high, d);',
        '    }',
        '    while (low < high) {',
        '        int mid = low + (high - low) / 2;',
        '        if (bouquets(days, k, mid) >= m) {',
        '            high = mid;',
        '        } else {',
        '            low = mid + 1;',
        '        }',
        '    }',
        '    return low;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'On day $6$ there are enough bouquets. What do you know about day $10$?',
          answer: 'There are enough on day $10$ too, because open flowers stay open.',
          choices: [
            { text: 'There are enough on day $10$ as well', why: 'Each flower that was open on day $6$ is still open.', right: true },
            { text: 'Day $10$ may have fewer', why: 'A flower never closes again.' },
            { text: 'Day $10$ has exactly one more', why: 'The number may stay the same or grow.' }
          ],
          code: ['find the first day with enough bouquets by halving the days'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How do you count the bouquets on one given day?',
          answer: 'Walk along the row once and count open flowers that stand side by side.',
          choices: [
            { text: 'Walk along the row and count open neighbours', why: 'A closed flower breaks the row, so you count from $0$ again.', right: true },
            { text: 'Count all open flowers and divide by $k$', why: 'They must stand next to each other.' },
            { text: 'Try all groups of $k$ flowers', why: 'One walk is enough.' }
          ],
          code: ['for each flower in the row:', '  if it is open, the row of open neighbours grows', '  else the row is broken'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The row of open neighbours has just reached $k$. What do you do?',
          answer: 'One bouquet is made. Start counting from $0$, because those flowers are used up.',
          choices: [
            { text: 'Add one bouquet and set `run` to $0$', why: 'A flower can be used only once.', right: true },
            { text: 'Add one bouquet and keep `run`', why: 'Then the same flowers would be used again.' },
            { text: 'Wait until the row ends', why: 'That works too, but then you have to divide by $k$.' }
          ],
          code: ['procedure bouquets(days, k, day):', '  made = 0', '  run = 0', '  for each d in days:', '    if d <= day:', '      run = run + 1', '      if run == k:', '        made = made + 1', '        run = 0', '    else:', '      run = 0', '  return made'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which days can be the answer at all?',
          answer: 'Days between the earliest and the latest opening day. On the latest, all flowers are open.',
          choices: [
            { text: 'From the smallest to the largest number in the list', why: 'Before the first nothing is open, and after the last nothing changes.', right: true },
            { text: 'From $1$ to $m \\times k$', why: 'That is a number of flowers, not of days.' },
            { text: 'Only the days up to the length of the row', why: 'A flower can open on a much later day.' }
          ],
          code: ['procedure bouquets(days, k, day):', '  made = 0', '  run = 0', '  for each d in days:', '    if d <= day:', '      run = run + 1', '      if run == k:', '        made = made + 1', '        run = 0', '    else:', '      run = 0', '  return made', 'low = min(days)', 'high = max(days)', 'while low < high:', '  test the middle day and drop a half'],
          added: [12, 13, 14, 15]
        },
        {
          label: '5. The decision (condition)',
          question: 'The middle day gives fewer than $m$ bouquets. Which days are left?',
          answer: 'Only the later ones: `low = mid + 1`.',
          choices: [
            { text: 'Only later days', why: 'Earlier days have at most as many open flowers.', right: true },
            { text: 'This day and the earlier ones', why: 'They cannot have more bouquets.' },
            { text: 'All days, you know nothing yet', why: 'The test has ruled out this day and all before it.' }
          ],
          code: ['procedure bouquets(days, k, day):', '  made = 0', '  run = 0', '  for each d in days:', '    if d <= day:', '      run = run + 1', '      if run == k:', '        made = made + 1', '        run = 0', '    else:', '      run = 0', '  return made', 'low = min(days)', '  high = max(days)', '  while low < high:', '    mid = low + (high - low) / 2', '    if bouquets(days, k, mid) >= m:', '      high = mid', '    else:', '      low = mid + 1', '  return low'],
          added: [13, 14, 15, 16, 17, 19, 20]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'You need $m \\times k = 6$ flowers and the row has $5$. What do you return?',
          answer: '$-1$, before any search. Even with all flowers open it can never work.',
          choices: [
            { text: '$-1$, right at the start', why: 'Without this check, the search would return the last day, which is wrong.', right: true },
            { text: 'The latest day', why: 'On that day all $5$ are open, and that is still too few.' },
            { text: '$0$', why: 'That would mean a day before the first flower.' }
          ],
          code: ['procedure bouquets(days, k, day):', '  made = 0', '  run = 0', '  for each d in days:', '    if d <= day:', '      run = run + 1', '      if run == k:', '        made = made + 1', '        run = 0', '    else:', '      run = 0', '  return made', 'procedure firstDay(days, m, k):', '  if m * k > length of days:', '    return -1', '  low = min(days)', '  high = max(days)', '  while low < high:', '    mid = low + (high - low) / 2', '    if bouquets(days, k, mid) >= m:', '      high = mid', '    else:', '      low = mid + 1', '  return low'],
          added: [12, 13, 14, 15]
        }
      ],
      generateSteps({ days, m, k }) {
        const n = days.length;
        const steps = [];
        let low = Math.min(...days);
        let high = Math.max(...days);
        const look = (day) => {
          const used = [];
          let run = [];
          days.forEach((d, i) => {
            if (d > day) run = [];
            else if (run.push(i) === k) {
              used.push(run);
              run = [];
            }
          });
          return used;
        };
        const push = (o, day) => {
          const used = day === undefined ? [] : look(day);
          steps.push({
            items: days.map((val, id) => ({ id, val })),
            ...(day === undefined ? {} : {
              found: used.flat(),
              trays: [
                { label: `open on day ${day}?`, items: days.map((d, id) => ({ id: `o${id}`, val: d <= day ? 'open' : '-' })), active: used.flat() },
                { label: 'bouquets (positions)', items: used.map((u, id) => ({ id: `b${id}`, val: u.join(',') })), active: [] }
              ]
            }),
            vars: { m, k, low, high }, ...o
          });
        };
        push({ say: `Make ${m} ${m === 1 ? 'bouquet' : 'bouquets'} of ${k} ${k === 1 ? 'flower' : 'neighbouring flowers'}. Each tile shows the day on which that flower opens.`, pseudoLine: [15, 16], cppLine: [25, 26, 27, 28, 29] });
        if (m * k > n) {
          push({ say: `${m} times ${k} is ${m * k}. The row has only ${n} flowers.`, pseudoLine: [13, 14], cppLine: [22, 23], ask: ask(`You need ${m * k} flowers and there are ${n}. What is the answer?`, ['-1', 'There are never enough flowers.', true], [`Day ${high}`, 'All flowers are open then, and still they are too few.'], [`Day ${high + 1}`, 'Waiting longer brings no new flowers.']) });
          push({ say: 'There will never be enough. Return -1.', pseudoLine: [13, 14], cppLine: [22, 23], result: -1 });
          return steps;
        }
        let asks = 0;
        while (low < high) {
          const mid = low + Math.floor((high - low) / 2);
          const made = look(mid).length;
          const ok = made >= m;
          push({ say: `Test the middle day, ${mid}: ${days.filter((d) => d <= mid).length} flowers are open, and they make ${made} ${made === 1 ? 'bouquet' : 'bouquets'}.`, vars: { m, k, low, high, mid, made }, pseudoLine: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], cppLine: [4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 18] }, mid);
          if (asks < 3 && mid > low) {
            asks++;
            push({
              say: `Day ${mid} gives ${made}. You need ${m}.`, vars: { m, k, low, high, mid, made }, pseudoLine: 18, cppLine: 32,
              ask: ask(`Day ${mid} gives ${made} of the ${m} bouquets you need. Which days stay possible?`,
                [`${low} to ${mid}`, ok ? `Day ${mid} is good enough, so later days are not the first.` : 'Earlier days cannot give more bouquets.', ok],
                [`${mid + 1} to ${high}`, ok ? 'They are good enough too, but they are not the first.' : `Day ${mid} and all days before it are ruled out.`, !ok],
                [`Only ${mid}`, ok ? 'An earlier day may be good enough too.' : 'It has just failed.'])
            }, mid);
          }
          if (ok) high = mid;
          else low = mid + 1;
          push(ok ? { say: `That is enough. Keep day ${mid} and the days before it.`, pseudoLine: [19, 20], cppLine: [33, 34] } : { say: `That is too few. Drop day ${mid} and the days before it.`, pseudoLine: [21, 22], cppLine: [35, 36] }, mid);
        }
        push({ say: `One day is left. Day ${low} is the first with ${m} ${m === 1 ? 'bouquet' : 'bouquets'}.`, pseudoLine: 23, cppLine: 39, result: low }, low);
        return steps;
      }
    }
  ],
  slips: [
    'Counting open flowers without checking that they are neighbours.',
    'Not setting `run` back to $0$ after a bouquet, so that one flower is used twice.',
    'Leaving out the check for $-1$. The search always ends on some day, even if that day is not good enough.'
  ],
  quiz: [
    {
      q: 'The days are [3, 3, 3, 3, 3], with $m = 2$ and $k = 2$. What is the answer?',
      choices: [
        { text: '$3$', why: 'On day 3 all five are open: two pairs and one left over.', right: true },
        { text: '$-1$', why: 'Four flowers are needed and there are five.' },
        { text: '$4$', why: 'On day 3 there are already enough.' }
      ]
    },
    {
      q: 'The days are [1, 9, 1], with $m = 1$ and $k = 2$. What is the answer?',
      choices: [
        { text: '$9$', why: 'The two early flowers are not neighbours, so you wait for the middle one.', right: true },
        { text: '$1$', why: 'Two flowers are open then, but a closed one stands between them.' },
        { text: '$-1$', why: 'On day 9 all are open.' }
      ]
    },
    {
      q: 'Why is it enough to look at days up to the largest number in the list?',
      choices: [
        { text: 'On that day every flower is open', why: 'Waiting longer changes nothing.', right: true },
        { text: 'The garden closes then', why: 'Nothing in the task says so.' },
        { text: 'Later days have fewer flowers', why: 'They have just as many.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log d)$',
    timeExplain: 'Each test walks along $n$ flowers. If the opening days span $d$ days, about $\\log_2 d$ tests are enough.',
    space: '$O(1)$',
    spaceExplain: 'Two counters and the two ends.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/minimum-days-to-make-m-bouquets',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/minimum-days-to-make-m-bouquets'
  }
};
