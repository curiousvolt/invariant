// One labelled row under the stage.
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'insert-interval',
  topic: 'greedy',
  title: 'Insert Interval',
  summary: 'The given time spans are sorted by start and do not overlap. Add a new span and join it with every span it touches, so that the list stays sorted and free of overlaps.',
  defaultInput: { spans: [[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], add: [4, 8] },
  extraInputs: [{ spans: [[3, 5]], add: [7, 9] }, { spans: [[3, 5]], add: [1, 2] }, { spans: [[1, 5]], add: [2, 3] }],
  makeInput() {
    const n = 3 + Math.floor(Math.random() * 3);
    const spans = [];
    let t = Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) {
      const end = t + Math.floor(Math.random() * 4);
      spans.push([t, end]);
      t = end + 1 + Math.floor(Math.random() * 4);
    }
    const from = Math.floor(Math.random() * (t + 2));
    return { spans, add: [from, from + Math.floor(Math.random() * 7)] };
  },
  expected({ spans, add }) {
    // paint half units, then read the painted stretches
    const on = new Set();
    for (const [a, b] of [...spans, add]) for (let x = 2 * a; x <= 2 * b; x++) on.add(x);
    const out = [];
    for (const x of [...on].sort((p, q) => p - q)) {
      if (!on.has(x - 1)) out.push([x / 2, x / 2]);
      out[out.length - 1][1] = x / 2;
    }
    return out;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](vector<vector<int>> a, vector<int> x) {',
    '    a.push_back(x);',
    '    sort(a.begin(), a.end());',
    '    vector<vector<int>> out;',
    '    for (auto& s : a) if (!out.empty() && s[0] <= out.back()[1]) out.back()[1] = max(out.back()[1], s[1]); else out.push_back(s);',
    '    return out;',
    '  };',
    '  vector<pair<vector<vector<int>>, vector<int>>> fixed = {{{{1, 3}, {6, 9}}, {2, 5}}, {{{1, 2}, {3, 5}, {6, 7}, {8, 10}, {12, 16}}, {4, 8}}, {{}, {5, 7}}, {{{1, 5}}, {2, 3}}, {{{1, 5}}, {6, 8}}, {{{1, 5}}, {5, 8}}, {{{3, 4}}, {1, 2}}, {{{3, 4}, {6, 7}}, {0, 9}}};',
    '  for (auto& f : fixed) if (insertSpan(f.first, f.second) != ref(f.first, f.second)) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<vector<int>> a;',
    '    int p = 0, n = rand() % 8;',
    '    for (int i = 0; i < n; ++i) { int e = p + rand() % 5; a.push_back({p, e}); p = e + 1 + rand() % 4; }',
    '    int s = rand() % 40;',
    '    vector<int> x = {s, s + rand() % 12};',
    '    if (insertSpan(a, x) != ref(a, x)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The new span sorts all others into three groups: finished before it, touching it, and starting after it.',
    uses: [
      { title: 'A calendar', detail: 'You add a meeting to a day that is already planned. Blocks that touch it grow together into one busy block.' },
      { title: 'Marking a text', detail: 'When you mark a new passage with a pen, it joins with every marked passage it touches.' }
    ]
  },
  story: {
    title: 'Three groups in one walk',
    text: 'Because the list is sorted, the three groups stand one behind the other. First come the spans that end before the new one begins. Then come those that touch it. Last come those that begin after it ends. So you walk along once, copy, melt together, and copy again.'
  },
  guessFirst: {
    question: 'The spans are [1, 3] and [6, 9], and you add [4, 5]. How many spans are there afterwards?',
    choices: ['$3$', '$2$', '$1$'],
    correctIndex: 0,
    explanation: '$4$ is after $3$, and $5$ is before $6$. The new span touches neither neighbour, so it stands on its own.'
  },
  onlyOneNote: 'You could add the new span at the end, sort, and use "Merge Intervals". But the list is sorted already, so one walk is enough.',
  approaches: [
    {
      id: 'three-parts',
      name: 'Before, touching, after',
      wasteful: null,
      idea: 'Copy all spans that end before the new one starts. Melt every span that touches it into the new one. Put the result down and copy the rest.',
      hasCallStack: false,
      pseudo: [
        'procedure insertSpan(spans, add):',
        '  out = empty list',
        '  start = add[0]',
        '  finish = add[1]',
        '  i = 0',
        '  while i < length of spans and spans[i][1] < start:',
        '    append spans[i] to out',
        '    i = i + 1',
        '  while i < length of spans and spans[i][0] <= finish:',
        '    start = min(start, spans[i][0])',
        '    finish = max(finish, spans[i][1])',
        '    i = i + 1',
        '  append [start, finish] to out',
        '  while i < length of spans:',
        '    append spans[i] to out',
        '    i = i + 1',
        '  return out'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'vector<vector<int>> insertSpan(const vector<vector<int>>& spans, const vector<int>& add) {',
        '    vector<vector<int>> out;',
        '    int start = add[0];',
        '    int finish = add[1];',
        '    int n = spans.size();',
        '    int i = 0;',
        '    while (i < n && spans[i][1] < start) {',
        '        out.push_back(spans[i]);',
        '        i++;',
        '    }',
        '    while (i < n && spans[i][0] <= finish) {',
        '        start = min(start, spans[i][0]);',
        '        finish = max(finish, spans[i][1]);',
        '        i++;',
        '    }',
        '    out.push_back({start, finish});',
        '    while (i < n) {',
        '        out.push_back(spans[i]);',
        '        i++;',
        '    }',
        '    return out;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Into which groups does the new span divide the others?',
          answer: 'Those that end before it, those that touch it, and those that begin after it.',
          choices: [
            { text: 'Before, touching, after', why: 'In a sorted list these groups follow one another.', right: true },
            { text: 'Longer and shorter ones', why: 'The length does not decide whether they touch.' },
            { text: 'Earlier and later ones only', why: 'Some lie across the new one and must be joined.' }
          ],
          code: ['copy what is before, join what touches, copy what is after'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How many times do you walk along the list?',
          answer: 'Once, in three parts with one common position.',
          choices: [
            { text: 'Once, in three loops that go on where the last one stopped', why: 'Each span belongs to exactly one group.', right: true },
            { text: 'Three times from the start', why: 'The groups stand one after the other.' },
            { text: 'Once for each pair of spans', why: 'The old spans never touch each other.' }
          ],
          code: ['while a span ends before the new one starts: copy it', 'while a span touches the new one: join them', 'put down the new span', 'copy the rest'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The new span is [4, 8] and it touches [3, 5]. What does it become?',
          answer: '[3, 8]: the smaller start and the larger end.',
          choices: [
            { text: '[3, 8]', why: '`min` of the starts and `max` of the ends covers both.', right: true },
            { text: '[4, 5]', why: 'That is only the part they share.' },
            { text: '[3, 5]', why: 'The part from $5$ to $8$ would be lost.' }
          ],
          code: ['while a span ends before the new one starts: copy it', 'while a span touches the new one:', '  start = smaller start, finish = larger end', 'put down the new span', 'copy the rest'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you carry along?',
          answer: 'The position in the list, and the start and end of the growing span.',
          choices: [
            { text: '`i`, `start` and `finish`', why: 'The new span may grow several times before it is put down.', right: true },
            { text: 'All spans that touch it', why: 'Only their smallest start and largest end matter.' },
            { text: 'The length of the new span', why: 'It follows from its two ends.' }
          ],
          code: ['  out = empty list', '  start = add[0]', '  finish = add[1]', '  i = 0', '  while i < length of spans and spans[i][1] < start:', '    append spans[i] to out', '    i = i + 1', 'while a span touches the new one:', '    start = min(start, spans[i][0])', '    finish = max(finish, spans[i][1])', '    i = i + 1', '  append [start, finish] to out', 'copy the rest'],
          added: [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11]
        },
        {
          label: '5. The decision (condition)',
          question: 'A span starts exactly where the new one ends. Does it touch?',
          answer: 'It does, so they are joined. The test is "starts at or before the end".',
          choices: [
            { text: 'They are joined', why: 'They share one point, and here that counts as touching.', right: true },
            { text: 'They stay apart', why: 'Then the list would hold [4, 8] and [8, 10], which overlap at $8$.' },
            { text: 'Only if they are equally long', why: 'The length does not matter.' }
          ],
          code: ['procedure insertSpan(spans, add):', '  out = empty list', '  start = add[0]', '  finish = add[1]', '  i = 0', '  while i < length of spans and spans[i][1] < start:', '    append spans[i] to out', '    i = i + 1', '  while i < length of spans and spans[i][0] <= finish:', '    start = min(start, spans[i][0])', '    finish = max(finish, spans[i][1])', '    i = i + 1', '  append [start, finish] to out', '  while i < length of spans:', '    append spans[i] to out', '    i = i + 1', '  return out'],
          added: [0, 8, 13, 16]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list is empty. What happens?',
          answer: 'No loop runs, and only the new span is put down.',
          choices: [
            { text: 'The result is the new span alone', why: 'It is always put down exactly once.', right: true },
            { text: 'The result is empty', why: 'The new span must be in the result.' },
            { text: 'The first loop fails', why: 'It checks `i < length` first.' }
          ],
          code: ['procedure insertSpan(spans, add):', '  out = empty list', '  start = add[0]', '  finish = add[1]', '  i = 0', '  while i < length of spans and spans[i][1] < start:', '    append spans[i] to out', '    i = i + 1', '  while i < length of spans and spans[i][0] <= finish:', '    start = min(start, spans[i][0])', '    finish = max(finish, spans[i][1])', '    i = i + 1', '  append [start, finish] to out', '  while i < length of spans:', '    append spans[i] to out', '    i = i + 1', '  return out'],
          added: [12]
        }
      ],
      generateSteps({ spans, add }) {
        const n = spans.length;
        const steps = [];
        const out = [];
        let [start, finish] = add;
        let i = 0;
        let asks = 0;
        const show = ([a, b]) => `${a}-${b}`;
        const push = (o) => steps.push({ items: spans.map((s, id) => ({ id, val: show(s) })), sorted: spans.map((_, k) => k).filter((k) => k < i), pointers: i < n ? { i } : {}, trays: [tray('new span', [show([start, finish])], [0]), tray('result', out.map(show))], vars: { start, finish }, ...o });
        push({ say: `Add the span from ${start} to ${finish}.`, pseudoLine: [1, 2, 3, 4], cppLine: [5, 6, 7, 8, 9] });
        const look = (group) => {
          if (asks >= 3 || i >= n) return;
          asks++;
          const [a, b] = spans[i];
          push({
            say: `The next span is ${show(spans[i])}. The new span is now ${show([start, finish])}.`, active: [i], ...(group === 0 ? { pseudoLine: [5, 6, 7], cppLine: [10, 11, 12] } : { pseudoLine: [8, 9, 10, 11], cppLine: [14, 15, 16, 17] }),
            ask: ask(`The new span is ${show([start, finish])}, and the next one is ${show(spans[i])}. What do you do with it?`,
              ['Copy it, it lies before', group === 0 ? `It ends at ${b}, before ${start}.` : `It ends at ${b}, which is not before ${start}.`, group === 0],
              ['Join it with the new span', group === 1 ? `It starts at ${a}, not after ${finish}, and it does not end before ${start}.` : group === 0 ? `It ends at ${b}, before the new one starts.` : `It starts at ${a}, after the new one ends.`, group === 1],
              ['Put the new span down first', group === 2 ? `It starts at ${a}, after ${finish}.` : 'The new span may still have to come later or grow.', group === 2])
          });
        };
        while (i < n && spans[i][1] < start) {
          look(0);
          out.push(spans[i]);
          i++;
          push({ say: `${show(spans[i - 1])} ends before ${start}. Copy it.`, active: [i - 1], pseudoLine: [5, 6, 7], cppLine: [10, 11, 12] });
        }
        let joined = 0;
        while (i < n && spans[i][0] <= finish) {
          if (joined < 1) look(1);
          start = Math.min(start, spans[i][0]);
          finish = Math.max(finish, spans[i][1]);
          i++;
          joined++;
          push({ say: `${show(spans[i - 1])} touches the new span. Together they are ${show([start, finish])}.`, active: [i - 1], pseudoLine: [8, 9, 10, 11], cppLine: [14, 15, 16, 17] });
        }
        look(2);
        out.push([start, finish]);
        push({ say: `Put down the new span ${show([start, finish])}.`, pseudoLine: 12, cppLine: 19 });
        while (i < n) {
          out.push(spans[i]);
          i++;
          push({ say: `${show(spans[i - 1])} starts later. Copy it.`, active: [i - 1], pseudoLine: [13, 14, 15], cppLine: [20, 21, 22] });
        }
        if (!asks) push({ say: 'All spans have been used.', pseudoLine: 12, cppLine: 19, ask: ask('The list is done. How often was the new span put down?', ['Once', 'It is one span, however much it has grown.', true], ['Once for each span it touched', 'Those have been melted into it.'], ['Never', 'It must be in the result.']) });
        push({ say: `The result has ${out.length} ${out.length === 1 ? 'span' : 'spans'}: ${out.map(show).join(', ')}.`, pseudoLine: 16, cppLine: 24, result: out });
        return steps;
      }
    }
  ],
  slips: [
    'Putting the new span down before it has finished growing.',
    'Comparing with the old end of the new span after a join. Use the grown one.',
    'Forgetting the new span when it belongs at the very end of the list.'
  ],
  quiz: [
    {
      q: 'Spans [1, 3] and [5, 8], new span [3, 5]. What is the result?',
      choices: [
        { text: '[1, 8]', why: 'The new span touches both at one point, and all three grow together.', right: true },
        { text: '[1, 3], [3, 5], [5, 8]', why: 'They share points, so they must be joined.' },
        { text: '[1, 5], [5, 8]', why: 'These two still touch at 5.' }
      ]
    },
    {
      q: 'Spans [2, 4], [6, 8], new span [0, 10]. How many spans remain?',
      choices: [
        { text: 'One', why: 'The new span covers both.', right: true },
        { text: 'Three', why: 'Overlapping spans are joined.' },
        { text: 'Two', why: 'Both old ones lie inside the new one.' }
      ]
    },
    {
      q: 'A span touches the new one if it starts at or before `finish`. Why is that single test enough in the second loop?',
      choices: [
        { text: 'Spans that end too early were already copied by the first loop', why: 'So the other condition holds by itself.', right: true },
        { text: 'Because all spans have the same length', why: 'They may differ.' },
        { text: 'Because the start never matters', why: 'It was tested in the first loop.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each of the $n$ spans is copied or joined once.',
    space: '$O(n)$',
    spaceExplain: 'The result holds up to $n + 1$ spans.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/insert-interval',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/insert-interval'
  }
};
