// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'painters-partition',
  topic: 'binary-search',
  title: 'Painter\'s Partition',
  summary: 'Boards stand in a row, and $k$ painters share them. Each painter takes boards that stand next to each other and needs one minute for each unit of length. All start together. Find the shortest time in which every board can be painted.',
  defaultInput: { boards: [7, 2, 5, 10, 8], k: 2 },
  extraInputs: [{ boards: [6], k: 3 }, { boards: [4, 4, 4, 4], k: 4 }, { boards: [1, 2, 3, 4], k: 1 }],
  makeInput() {
    const n = 4 + Math.floor(Math.random() * 4);
    return { boards: Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 11)), k: 2 + Math.floor(Math.random() * 3) };
  },
  expected({ boards, k }) {
    let best = Infinity;
    const cut = (from, left, longest) => {
      if (from === boards.length) best = Math.min(best, longest);
      else if (left > 0) for (let to = from + 1, sum = 0; to <= boards.length; to++) cut(to, left - 1, Math.max(longest, (sum += boards[to - 1])));
    };
    cut(0, k, 0);
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a, int k) {',
    '    int n = a.size();',
    '    vector<vector<long long>> t(k + 1, vector<long long>(n + 1, 1000000000000LL));',
    '    t[0][0] = 0;',
    '    for (int p = 1; p <= k; ++p) for (int j = 0; j <= n; ++j) {',
    '      t[p][j] = t[p - 1][j];',
    '      long long s = 0;',
    '      for (int i = j - 1; i >= 0; --i) { s += a[i]; t[p][j] = min(t[p][j], max(t[p - 1][i], s)); }',
    '    }',
    '    return t[k][n];',
    '  };',
    '  vector<pair<vector<int>, int>> fixed = {{{10, 20, 30, 40}, 2}, {{5, 5, 5, 5}, 2}, {{5}, 4}, {{1, 100, 1}, 3}, {{3, 1, 4, 1, 5}, 1}};',
    '  for (auto& f : fixed) if (shortestTime(f.first, f.second) != ref(f.first, f.second)) return 1;',
    '  if (shortestTime({2000000000, 2000000000}, 1) != 4000000000LL) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a(1 + rand() % 10);',
    '    for (int& x : a) x = 1 + rand() % 50;',
    '    int k = 1 + rand() % 6;',
    '    if (shortestTime(a, k) != ref(a, k)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Do not ask "how should we share the work?" Ask "can we be done in $20$ minutes?" The second question almost answers itself.',
    uses: [
      { title: 'Sharing a long text', detail: 'Chapters of a book are given to several translators, each getting chapters in a row. When can the whole book be ready at the earliest?' },
      { title: 'Cutting a queue', detail: 'Trucks wait in a line and are sent to several ramps in blocks. The slowest ramp decides when all are unloaded.' }
    ]
  },
  story: {
    title: 'The slowest one decides',
    text: 'When people work side by side, the job is done when the last of them is done. So making the total smaller does not help. Only the largest share counts. That is why these tasks speak of the smallest possible maximum: you try to make the worst share as small as you can.'
  },
  guessFirst: {
    question: 'Boards of length $10$, $20$ and $30$, and two painters. What is the shortest time?',
    choices: ['$30$ minutes', '$40$ minutes', '$60$ minutes'],
    correctIndex: 0,
    explanation: 'One paints $10$ and $20$, which is $30$ minutes. The other paints the $30$. Both are ready together.'
  },
  onlyOneNote: 'The slow way tries $1, 2, 3, \\dots$ minutes with the very same test. "Split Array - Largest Sum" shows both, and this lesson looks at the test itself.',
  approaches: [
    {
      id: 'search-time',
      name: 'Binary search on the time',
      wasteful: null,
      idea: 'Fix a time. Let the first painter take boards until the next one would be too much, then call the next painter. If at most $k$ painters are needed, the time is enough. Search for the smallest such time.',
      hasCallStack: false,
      pseudo: [
        'procedure paintersNeeded(boards, time):',
        '  painters = 1',
        '  busy = 0',
        '  for each b in boards:',
        '    if busy + b > time:',
        '      painters = painters + 1',
        '      busy = 0',
        '    busy = busy + b',
        '  return painters',
        'procedure shortestTime(boards, k):',
        '  low = 0',
        '  high = 0',
        '  for each b in boards:',
        '    low = max(low, b)',
        '    high = high + b',
        '  while low < high:',
        '    mid = low + (high - low) / 2',
        '    if paintersNeeded(boards, mid) <= k:',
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
        'int paintersNeeded(const vector<int>& boards, long long time) {',
        '    int painters = 1;',
        '    long long busy = 0;',
        '    for (int b : boards) {',
        '        if (busy + b > time) {',
        '            painters++;',
        '            busy = 0;',
        '        }',
        '        busy += b;',
        '    }',
        '    return painters;',
        '}',
        '',
        'long long shortestTime(const vector<int>& boards, int k) {',
        '    long long low = 0;',
        '    long long high = 0;',
        '    for (int b : boards) {',
        '        low = max(low, (long long) b);',
        '        high += b;',
        '    }',
        '    while (low < high) {',
        '        long long mid = low + (high - low) / 2;',
        '        if (paintersNeeded(boards, mid) <= k) {',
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
          question: 'You are given $20$ minutes and want to know whether that is enough. How much should the first painter take?',
          answer: 'As many boards as fit into $20$ minutes. Taking fewer only leaves more for the others.',
          choices: [
            { text: 'As many boards as fit into the time', why: 'It never hurts the others, because they get less to do.', right: true },
            { text: 'Half of the boards', why: 'Half of the boards may take far longer than $20$ minutes.' },
            { text: 'Only the first board', why: 'Then more painters may be needed than necessary.' }
          ],
          code: ['fix a time; fill one painter after the other; count how many painters it takes'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats inside the test of one time?',
          answer: 'Take the next board and see whether it still fits to the painter at work.',
          choices: [
            { text: 'For each board: does it still fit?', why: 'One walk along the row answers the question for this time.', right: true },
            { text: 'Trying all ways to share the boards', why: 'Filling up from the left is enough.' },
            { text: 'Sorting the boards', why: 'They must stay in their order.' }
          ],
          code: ['for each b in boards:', '  give it to this painter if it fits, else call the next one'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The time is $20$. The painter has $14$ minutes of work, and the next board has length $10$. What happens?',
          answer: '$24$ is too much. A new painter starts with this board.',
          choices: [
            { text: 'A new painter takes this board', why: 'The count goes up by one, and the new painter has $10$ minutes of work.', right: true },
            { text: 'The painter does $6$ of it', why: 'A board is never shared.' },
            { text: 'The painter takes it anyway', why: 'Then the work would take $24$ minutes.' }
          ],
          code: ['procedure paintersNeeded(boards, time):', '  painters = 1', '  busy = 0', '  for each b in boards:', '    if busy + b > time:', '      painters = painters + 1', '      busy = 0', '    busy = busy + b', '  return painters'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which times are worth testing?',
          answer: 'From the longest board to the sum of all boards.',
          choices: [
            { text: 'From the longest board to the sum of all', why: 'Someone must paint the longest one alone, and one painter alone needs the sum.', right: true },
            { text: 'From $1$ to the longest board', why: 'One painter may have to do more than one board.' },
            { text: 'From $0$ to $k$', why: '$k$ counts painters, not minutes.' }
          ],
          code: ['procedure paintersNeeded(boards, time):', '  painters = 1', '  busy = 0', '  for each b in boards:', '    if busy + b > time:', '      painters = painters + 1', '      busy = 0', '    busy = busy + b', '  return painters', 'procedure shortestTime(boards, k):', '  low = 0', '  high = 0', '  for each b in boards:', '    low = max(low, b)', '    high = high + b', '  test the middle time and drop a half'],
          added: [9, 10, 11, 13, 14, 15]
        },
        {
          label: '5. The decision (condition)',
          question: '$k$ is $3$, and for the middle time only $2$ painters are needed. Is that all right?',
          answer: 'It is enough time. The third painter may rest, so keep this time and look for less.',
          choices: [
            { text: 'The time is enough, look for a shorter one', why: 'Needing fewer than $k$ painters is even better.', right: true },
            { text: 'The time fails, all $3$ must work', why: 'Nobody asks that. A free painter never makes it slower.' },
            { text: 'The answer is this time', why: 'A shorter one may work with $3$ painters.' }
          ],
          code: ['procedure paintersNeeded(boards, time):', '  painters = 1', '  busy = 0', '  for each b in boards:', '    if busy + b > time:', '      painters = painters + 1', '      busy = 0', '    busy = busy + b', '  return painters', 'procedure shortestTime(boards, k):', '  low = 0', '  high = 0', '  for each b in boards:', '    low = max(low, b)', '    high = high + b', 'while low < high:', '    mid = low + (high - low) / 2', '    if paintersNeeded(boards, mid) <= k:', '      high = mid', '    else:', '      low = mid + 1'],
          added: [15, 16, 17, 18, 19, 20]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why must `low` not start below the longest board?',
          answer: 'The test would then put that board alone on a painter, although it does not fit, and say that the time is enough.',
          choices: [
            { text: 'A board longer than the time would still be given to someone', why: 'The test only checks boards that are added, so it relies on every board fitting.', right: true },
            { text: 'The loop would never end', why: 'It would end, but perhaps with a time that is too short.' },
            { text: 'It would only be slower', why: 'It could also be wrong.' }
          ],
          code: ['procedure paintersNeeded(boards, time):', '  painters = 1', '  busy = 0', '  for each b in boards:', '    if busy + b > time:', '      painters = painters + 1', '      busy = 0', '    busy = busy + b', '  return painters', 'procedure shortestTime(boards, k):', '  low = 0', '  high = 0', '  for each b in boards:', '    low = max(low, b)', '    high = high + b', '  while low < high:', '    mid = low + (high - low) / 2', '    if paintersNeeded(boards, mid) <= k:', '      high = mid', '    else:', '      low = mid + 1', '  return low'],
          added: [10, 13]
        }
      ],
      generateSteps({ boards, k }) {
        const steps = [];
        let low = Math.max(...boards);
        let high = boards.reduce((a, b) => a + b, 0);
        const share = (time) => {
          const out = [[]];
          let busy = 0;
          boards.forEach((b, i) => {
            if (busy + b > time) {
              out.push([]);
              busy = 0;
            }
            busy += b;
            out.at(-1).push(i);
          });
          return out;
        };
        const push = (o, time) => {
          const parts = time === undefined ? [] : share(time);
          steps.push({
            items: boards.map((val, id) => ({ id, val })),
            special: Object.fromEntries(parts.flatMap((p, j) => p.map((i) => [i, `P${j + 1}`]))),
            trays: [{ label: time === undefined ? 'work of each painter' : `work of each painter, at most ${time}`, items: parts.map((p, j) => ({ id: `w${j}`, val: `P${j + 1}: ${p.reduce((t, i) => t + boards[i], 0)}` })), active: parts.map((_, j) => j).filter((j) => j >= k) }],
            vars: { k, low, high }, ...o
          });
        };
        push({ say: `${k} painters. The time is at least ${low}, the longest board, and at most ${high}, the sum of all.`, pseudoLine: [10, 11, 12, 13, 14], cppLine: [18, 19, 20, 21, 22] });
        let asks = 0;
        while (low < high) {
          const mid = low + Math.floor((high - low) / 2);
          const parts = share(mid);
          const ok = parts.length <= k;
          push({ say: `Are ${mid} minutes enough? Fill the painters from the left. ${parts.length} ${parts.length === 1 ? 'is' : 'are'} needed.`, vars: { k, low, high, mid, painters: parts.length }, pseudoLine: [0, 1, 2, 3, 4, 5, 6, 7, 8], cppLine: [4, 5, 6, 7, 8, 9, 10, 12, 14] }, mid);
          if (asks < 3 && mid > low) {
            asks++;
            push({
              say: `${mid} minutes need ${parts.length} ${parts.length === 1 ? 'painter' : 'painters'}, and there are ${k}.`, vars: { k, low, high, mid, painters: parts.length }, pseudoLine: 16, cppLine: 25,
              ask: ask(`${mid} minutes need ${parts.length} ${parts.length === 1 ? 'painter' : 'painters'}, and you have ${k}. Which times stay possible?`,
                [`${low} to ${mid}`, ok ? `${mid} is enough, so no longer time can be the shortest.` : `${mid} is too short, and so is everything below it.`, ok],
                [`${mid + 1} to ${high}`, ok ? 'They are enough too, but longer than needed.' : `${mid} and all shorter times are ruled out.`, !ok],
                [`Only ${mid}`, ok ? 'A shorter time may be enough too.' : 'It has just failed.'])
            }, mid);
          }
          if (ok) high = mid;
          else low = mid + 1;
          push(ok ? { say: `${mid} minutes are enough. Look for a shorter time.`, pseudoLine: [17, 18], cppLine: [26, 27] } : { say: `${mid} minutes are too short. Drop them and everything below.`, pseudoLine: [19, 20], cppLine: [28, 29] }, mid);
        }
        push({ say: `One time is left. The shortest time is ${low} minutes.`, pseudoLine: 21, cppLine: 32, result: low }, low);
        return steps;
      }
    }
  ],
  slips: [
    'Starting `low` at $0$ or $1$. A time shorter than the longest board can pass the test by mistake.',
    'Asking for exactly $k$ painters. Fewer are fine too.',
    'Sharing the total evenly. Boards cannot be cut, and each painter\'s boards stand side by side.'
  ],
  quiz: [
    {
      q: 'Boards [5, 5, 5, 5] and $2$ painters. What is the shortest time?',
      choices: [
        { text: '$10$', why: 'Two boards for each.', right: true },
        { text: '$5$', why: 'That would need four painters.' },
        { text: '$20$', why: 'That is one painter alone.' }
      ]
    },
    {
      q: 'There are more painters than boards. What is the shortest time?',
      choices: [
        { text: 'The length of the longest board', why: 'Each board gets its own painter, and the longest takes the most time.', right: true },
        { text: 'The sum of all boards', why: 'That is the time for a single painter.' },
        { text: '$0$', why: 'Every board still has to be painted.' }
      ]
    },
    {
      q: 'Boards [9, 1, 9] and $2$ painters. What is the shortest time?',
      choices: [
        { text: '$10$', why: 'One paints 9 and 1, the other 9.', right: true },
        { text: '$9$', why: 'Then the board of length 1 would need a third painter.' },
        { text: '$18$', why: 'That gives one painter both long boards, but they are not neighbours.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log s)$',
    timeExplain: 'Each test walks along $n$ boards. If the lengths add up to $s$, about $\\log_2 s$ tests are enough.',
    space: '$O(1)$',
    spaceExplain: 'One counter and one running sum.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/painters-partition',
    blog: null
  }
};
