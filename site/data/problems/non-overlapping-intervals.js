export default {
  slug: 'non-overlapping-intervals',
  topic: 'greedy',
  title: 'Non-overlapping Intervals',
  summary: 'Remove as few intervals as possible so that the rest do not overlap. Intervals that only touch, such as $1$ to $2$ and $2$ to $3$, are fine. Return how many you remove.',
  defaultInput: { intervals: [[1, 5], [2, 3], [3, 4], [1, 3], [4, 7]] },
  extraInputs: [{ intervals: [[1, 2]] }, { intervals: [[1, 2], [2, 3]] }, { intervals: [[1, 2], [1, 2], [1, 2]] }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 2);
    return {
      intervals: Array.from({ length: n }, () => {
        const s = 1 + Math.floor(Math.random() * 11);
        return [s, s + 1 + Math.floor(Math.random() * 5)];
      })
    };
  },
  expected({ intervals }) {
    const n = intervals.length;
    let keep = 0;
    for (let m = 0; m < 1 << n; m++) {
      const kept = intervals.filter((_, i) => (m >> i) & 1);
      if (kept.every((a, i) => kept.every((b, j) => i === j || a[0] >= b[1] || b[0] >= a[1]))) keep = Math.max(keep, kept.length);
    }
    return n - keep;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<vector<int>>& a) {',
    '    int n = a.size(), keep = 0;',
    '    for (int m = 0; m < (1 << n); ++m) {',
    '      bool ok = true;',
    '      for (int i = 0; i < n && ok; ++i) for (int j = i + 1; j < n && ok; ++j)',
    '        if ((m >> i & 1) && (m >> j & 1) && !(a[i][0] >= a[j][1] || a[j][0] >= a[i][1])) ok = false;',
    '      if (ok) keep = max(keep, __builtin_popcount(m));',
    '    }',
    '    return n - keep;',
    '  };',
    '  vector<vector<vector<int>>> fixed = {{}, {{1, 2}}, {{1, 2}, {2, 3}, {3, 4}, {1, 3}}, {{1, 2}, {1, 2}, {1, 2}}, {{1, 2}, {2, 3}}, {{-5, 0}, {-3, -1}, {-1, 4}}, {{1, 100}, {2, 3}, {4, 5}}};',
    '  for (auto& a : fixed) if (fewestRemoved(a) != ref(a)) return 1;',
    '  for (int t = 0; t < 200; ++t) {',
    '    vector<vector<int>> a(rand() % 10);',
    '    for (auto& x : a) { int s = rand() % 25 - 10; x = {s, s + 1 + rand() % 9}; }',
    '    if (fewestRemoved(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Removing as few as possible is keeping as many as possible, and you know how to do that.',
    uses: [
      { title: 'Cleaning up a calendar', detail: 'Two people have booked the same room again and again. Which bookings have to go so that the fewest are cancelled?' },
      { title: 'Labels on a map', detail: 'Labels along a road overlap. Drop as few as possible so that the rest can be read.' }
    ]
  },
  story: {
    title: 'When two clash, the later end goes',
    text: 'Two intervals overlap, so one of them has to go. Which one? Nothing before them is affected, because that part is settled. For what comes after, only the end matters. The one that ends later can only get in the way of more. So keep the earlier end. Sorting by end makes this automatic: the one you already kept is always the one to keep.'
  },
  guessFirst: {
    question: 'The intervals are $1$ to $100$, $2$ to $3$, $4$ to $5$ and $6$ to $7$. How many must be removed?',
    choices: ['$3$', '$1$', '$2$'],
    correctIndex: 1,
    explanation: 'Remove the long one, and the three short ones do not overlap. If you kept whatever starts first, you would have to remove three.'
  },
  onlyOneNote: 'It is the rule from "N meetings in one room", used to count what is left out. The only other change is that touching is allowed here.',
  approaches: [
    {
      id: 'keep-earliest-end',
      name: 'Keep the earliest end',
      wasteful: null,
      idea: 'Sort by end. Keep an interval if it starts at or after the end of the last kept one. Count all others as removed.',
      hasCallStack: false,
      pseudo: [
        'byEnd = empty list',
        'for each x in intervals:',
        '  append [x[1], x[0]] to byEnd',
        'sort byEnd',
        'removed = 0',
        'lastEnd = -infinity',
        'for each x in byEnd:',
        '  if x[1] >= lastEnd:',
        '    lastEnd = x[0]',
        '  else:',
        '    removed = removed + 1',
        'return removed'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        '#include <climits>',
        'using namespace std;',
        '',
        'int fewestRemoved(const vector<vector<int>>& intervals) {',
        '    vector<pair<int, int>> byEnd;',
        '    for (auto& x : intervals) {',
        '        byEnd.push_back({x[1], x[0]});',
        '    }',
        '    sort(byEnd.begin(), byEnd.end());',
        '    int removed = 0;',
        '    int lastEnd = INT_MIN;',
        '    for (auto& x : byEnd) {',
        '        if (x.second >= lastEnd) {',
        '            lastEnd = x.first;',
        '        } else {',
        '            removed++;',
        '        }',
        '    }',
        '    return removed;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: '"Remove as few as possible" is awkward. What is the same thing said the other way round?',
          answer: '"Keep as many as possible." What is not kept is removed.',
          choices: [
            { text: 'Keep as many as possible', why: 'Kept and removed always add up to all of them.', right: true },
            { text: 'Keep the longest ones', why: 'Long intervals clash with more others.' },
            { text: 'Remove one from every overlapping pair', why: 'One long interval can be in many pairs, and removing it once is enough.' }
          ],
          code: ['keep as many as possible by always keeping the earliest end; count the rest'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'You walk through the intervals sorted by end. What happens to each one?',
          answer: 'It is kept or counted as removed, once and for all.',
          choices: [
            { text: 'It is kept or counted as removed', why: 'Every decision is final, so one walk is enough.', right: true },
            { text: 'It is merged with the last one', why: 'That is another task. Here intervals are never joined.' },
            { text: 'It is compared with all the kept ones', why: 'If it is clear of the last one, it is clear of all.' }
          ],
          code: ['sort the intervals by end', 'for each interval:', '  keep it, or count it as removed'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The last kept interval ends at $5$, and the next one is $4$ to $8$. What do you do?',
          answer: 'It overlaps, so count it as removed. `lastEnd` stays $5$.',
          choices: [
            { text: 'Count it as removed, and leave `lastEnd` at $5$', why: 'It is not kept, so it blocks nothing.', right: true },
            { text: 'Count it as removed, and set `lastEnd` to $8$', why: 'A removed interval takes up no room.' },
            { text: 'Keep it and remove the one that ends at $5$', why: 'That one ends earlier, so it leaves more room.' }
          ],
          code: ['sort the intervals by end', 'for each interval:', '  if it fits after the last kept one: lastEnd = its end', '  otherwise: removed = removed + 1'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'To sort by end with an ordinary sort, how do you write the interval $2$ to $6$?',
          answer: 'As the pair $[6, 2]$, with the end first. A pair is sorted by its first part.',
          choices: [
            { text: 'As $[6, 2]$', why: 'The end now decides the order.', right: true },
            { text: 'As $[2, 6]$', why: 'That sorts by start.' },
            { text: 'As $4$, its length', why: 'The length does not say when it ends.' }
          ],
          code: ['byEnd = empty list', 'for each x in intervals:', '  append [x[1], x[0]] to byEnd', 'sort byEnd', 'removed = 0', 'for each x in byEnd:', '  if it fits after the last kept one: lastEnd = x[0]', '  otherwise: removed = removed + 1'],
          added: [0, 1, 2, 3, 4, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'The last kept interval ends at $3$, and the next one starts at $3$. Touching is allowed. Do you keep it?',
          answer: 'You keep it. The test is `>=`, so an equal start fits.',
          choices: [
            { text: 'Keep it, the test is `>=`', why: 'They share only a point, which this task allows.', right: true },
            { text: 'Remove it, the test is `>`', why: 'That is the rule for the meeting room, not for this task.' },
            { text: 'Join the two', why: 'Nothing is joined here.' }
          ],
          code: ['byEnd = empty list', 'for each x in intervals:', '  append [x[1], x[0]] to byEnd', 'sort byEnd', 'removed = 0', 'for each x in byEnd:', '  if x[1] >= lastEnd:', '    lastEnd = x[0]', '  else:', '    removed = removed + 1'],
          added: [6, 7, 8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Starts can be negative here. What should `lastEnd` be at the beginning?',
          answer: 'Minus infinity, so that the first interval always fits.',
          choices: [
            { text: 'Minus infinity', why: 'Every start is at least that.', right: true },
            { text: '$0$', why: 'An interval that starts at $-5$ would be removed by mistake.' },
            { text: 'The end of the first interval', why: 'The first interval would then clash with itself.' }
          ],
          code: ['byEnd = empty list', 'for each x in intervals:', '  append [x[1], x[0]] to byEnd', 'sort byEnd', 'removed = 0', 'lastEnd = -infinity', 'for each x in byEnd:', '  if x[1] >= lastEnd:', '    lastEnd = x[0]', '  else:', '    removed = removed + 1', 'return removed'],
          added: [5, 11]
        }
      ],
      generateSteps({ intervals }) {
        const arr = intervals.map(([s, e], id) => ({ id, s, e, val: `${s}-${e}` }));
        const steps = [];
        const kept = [];
        const gone = [];
        const tray = (label, list, k) => ({ label, items: list.map((i) => ({ id: `${k}${arr[i].id}`, val: arr[i].val })), active: [] });
        const push = (o) => steps.push({ items: arr.map(({ id, val }) => ({ id, val })), trays: [tray('kept', kept, 'k'), tray('removed', gone, 'r')], ...o });
        push({ say: 'Each tile is an interval, written as start-end.', vars: { n: arr.length }, pseudoLine: [0, 1, 2], cppLine: [6, 7, 8] });
        arr.sort((a, b) => a.e - b.e || a.s - b.s);
        push({ say: 'Sort them by end.', vars: { removed: 0 }, pseudoLine: [3, 4, 5], cppLine: [10, 11, 12] });
        let last = -Infinity;
        let asks = 0;
        const seen = [];
        arr.forEach((x, i) => {
          const fits = x.s >= last;
          if (i > 0 && asks < 3) {
            asks++;
            push({
              say: `The last kept interval ends at ${last}. The next one is ${x.val}.`,
              ask: {
                q: `The last kept interval ends at ${last}. The next one runs from ${x.s} to ${x.e}. What do you do?`,
                choices: [
                  { text: 'Keep it', why: fits ? (x.s === last ? 'They only touch, and that is allowed.' : `It starts at ${x.s}, after ${last}.`) : `It starts at ${x.s}, before ${last}, so they overlap.`, right: fits },
                  { text: 'Remove it', why: fits ? 'It does not overlap with anything that is kept.' : `They overlap, and the one that is kept ends no later.`, right: !fits },
                  { text: 'Remove the last kept one instead', why: 'It ends no later than this one, so keeping it is never worse.' }
                ]
              },
              vars: { lastEnd: last, removed: gone.length }, pseudoLine: 7, cppLine: 14, active: [i], found: [...kept], sorted: [...seen], pointers: { x: i }
            });
          }
          if (fits) {
            kept.push(i);
            last = x.e;
          } else gone.push(i);
          seen.push(i);
          push({ say: fits ? `Keep ${x.val}. The last end is now ${last}.` : `${x.s} is before ${last}. Remove ${x.val}.`, vars: { lastEnd: last, removed: gone.length }, pseudoLine: fits ? [7, 8] : [9, 10], cppLine: fits ? [14, 15] : [16, 17], active: [i], compare: [i], found: [...kept], sorted: [...seen], pointers: { x: i } });
        });
        push({ say: `${gone.length} interval${gone.length === 1 ? ' has' : 's have'} to be removed.`, vars: { removed: gone.length }, pseudoLine: 11, cppLine: 20, found: [...kept], sorted: [...seen], result: gone.length });
        return steps;
      }
    }
  ],
  slips: [
    'Sorting by start and keeping the first one. A long early interval then costs many others.',
    'Changing `lastEnd` for an interval that has been removed.',
    'Using `>` where touching is allowed.'
  ],
  quiz: [
    {
      q: 'Three copies of the interval $1$ to $2$ are given. How many must be removed?',
      choices: [
        { text: '$2$', why: 'Copies overlap, so only one can stay.', right: true },
        { text: '$3$', why: 'One of them may stay.' },
        { text: '$0$', why: 'Equal intervals cover the same stretch.' }
      ]
    },
    {
      q: 'The intervals are $1$ to $4$, $3$ to $6$ and $5$ to $8$. How many must be removed?',
      choices: [
        { text: '$1$', why: 'Without the middle one, the other two are apart.', right: true },
        { text: '$2$', why: 'The first and the third do not overlap.' },
        { text: '$0$', why: 'The middle one overlaps with both.' }
      ]
    },
    {
      q: 'Two people sort by end but treat equal ends differently: one puts the earlier start first, the other the later start. Who gets the right answer?',
      choices: [
        { text: 'Both', why: 'Intervals of positive length with the same end always overlap, so only one of them can stay. Which one does not matter, as only its end counts later.', right: true },
        { text: 'Only the one with the later start first', why: 'If any of them fits, the walk keeps one of them, and all have the same end.' },
        { text: 'Neither', why: 'The rule needs only that ends are in order.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log n)$',
    timeExplain: 'Sorting $n$ intervals, and then one walk.',
    space: '$O(n)$',
    spaceExplain: 'The sorted list of pairs holds every interval once.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/non-overlapping-intervals',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/non-overlapping-intervals'
  }
};
