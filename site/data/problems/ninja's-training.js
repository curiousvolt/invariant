// A table: plain values in, tiles with fixed ids out.
const cells = (rows, active = [], done = []) => ({ rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active, done });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'ninja\'s-training',
  topic: 'dp',
  title: 'Ninja\'s Training',
  summary: 'A training plan lasts $n$ days. Each day offers three activities with different points, and you do exactly one. You may not do the same activity on two days in a row. How many points can you collect at most?',
  defaultInput: { points: [[10, 40, 70], [20, 50, 80], [30, 60, 90], [15, 10, 60]] },
  extraInputs: [{ points: [[1, 2, 5]] }, { points: [[1, 2, 5], [3, 1, 1], [3, 3, 3]] }, { points: [[5, 5, 5], [5, 5, 5]] }],
  makeInput() {
    return { points: Array.from({ length: 4 }, () => Array.from({ length: 3 }, () => 1 + Math.floor(Math.random() * 30))) };
  },
  expected({ points }) {
    const go = (d, last) => (d === points.length ? 0 : Math.max(...[0, 1, 2].filter((a) => a !== last).map((a) => points[d][a] + go(d + 1, a))));
    return go(0, -1);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <functional>',
    'int main() {',
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<vector<int>> p(1 + rand() % 9, vector<int>(3));',
    '    for (auto& r : p) for (int& x : r) x = rand() % 60;',
    '    function<int(int, int)> go = [&](int d, int last) {',
    '      if (d == (int)p.size()) return 0;',
    '      int b = 0;',
    '      for (int a = 0; a < 3; ++a) if (a != last) b = max(b, p[d][a] + go(d + 1, a));',
    '      return b;',
    '    };',
    '    if (mostPoints(p) != go(0, -1)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Taking the best activity each day is forbidden: you would do the same one twice. Which day do you give way?',
    uses: [
      { title: 'Crops on a field', detail: 'The same plant must not grow twice in a row, but each year has its best plant.' },
      { title: 'Painting houses', detail: 'Neighbouring houses need different colours, and each colour has its price.' }
    ]
  },
  story: {
    title: 'The past in three numbers',
    text: 'Suppose you know the best total up to yesterday, once for each activity that yesterday ended with. If you want to run today, yesterday must have been something else: take the better of the two other totals and add today\'s points for running. Do this for all three activities, and you have the three numbers for today. All older days are packed into them.'
  },
  guessFirst: {
    question: 'The best totals up to yesterday are $70$ (ending with A), $90$ (B) and $80$ (C). Today B gives $10$. What is the best total that ends with B today?',
    choices: ['$100$', '$90$', '$80$'],
    correctIndex: 1,
    explanation: 'Yesterday must not end with B, so take the better of $70$ and $80$, and add $10$.'
  },
  onlyOneNote: 'Trying all plans takes about $2^n$ steps. Remembering three totals is the way to go, and it is the only one shown.',
  approaches: [
    {
      id: 'three-totals',
      name: 'Keep three totals',
      wasteful: null,
      idea: 'For each activity, keep the best total of a plan that ends with it. For the next day, add today\'s points to the better of the two other totals.',
      hasCallStack: false,
      pseudo: [
        'procedure mostPoints(points):',
        '  best = copy of points[0]',
        '  for day from 1 to length of points - 1:',
        '    a = points[day][0] + max(best[1], best[2])',
        '    b = points[day][1] + max(best[0], best[2])',
        '    c = points[day][2] + max(best[0], best[1])',
        '    best = [a, b, c]',
        '  return max(best[0], max(best[1], best[2]))'
      ],
      cpp: [
        '#include <algorithm>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int mostPoints(const vector<vector<int>>& points) {',
        '    vector<int> best = points[0];',
        '    for (int day = 1; day < (int)points.size(); day++) {',
        '        int a = points[day][0] + max(best[1], best[2]);',
        '        int b = points[day][1] + max(best[0], best[2]);',
        '        int c = points[day][2] + max(best[0], best[1]);',
        '        best = {a, b, c};',
        '    }',
        '    return max(best[0], max(best[1], best[2]));',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What must you know about yesterday before you choose today?',
          answer: 'Which activity it ended with, and the best total for that.',
          choices: [
            { text: 'The best total for each possible last activity', why: 'The last activity limits today\'s choice.', right: true },
            { text: 'Only the best total', why: 'You would not know which activity is forbidden.' },
            { text: 'The whole plan so far', why: 'Everything before yesterday no longer limits you.' }
          ],
          code: ['best[x] = largest total of a plan that ends with activity x'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'From the three totals of one day, make the three of the next.',
          choices: [
            { text: 'One step for each day', why: 'At the end, the largest total is the answer.', right: true },
            { text: 'Try all plans', why: 'There are $3 \\cdot 2^{n-1}$ of them.' },
            { text: 'Take the best activity and repair clashes afterwards', why: 'One repair can cause the next clash.' }
          ],
          code: ['totals of the first day = its points', 'for each further day: make three new totals', 'answer = the largest total'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you get today\'s total for activity $0$?',
          answer: 'Today\'s points for it, plus the better of the totals ending with $1$ or $2$.',
          choices: [
            { text: '`points[day][0] + max(best[1], best[2])`', why: 'Yesterday must have been a different activity.', right: true },
            { text: '`points[day][0] + best[0]`', why: 'That would do activity $0$ twice in a row.' },
            { text: '`points[day][0] + max` of all three', why: '`best[0]` is not allowed here.' }
          ],
          code: ['totals of the first day = its points', 'for each further day:', '  for each activity: today\'s points + the better of the two other totals', 'answer = the largest total'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why are the new totals put into `a`, `b` and `c` first?',
          answer: 'All three need the old totals of yesterday.',
          choices: [
            { text: 'Because the old values are still needed', why: 'Writing `best[0]` at once would spoil the other two.', right: true },
            { text: 'To save memory', why: 'It takes three more numbers.' },
            { text: 'Because they are printed', why: 'Only the last answer is given back.' }
          ],
          code: ['procedure mostPoints(points):', '  best = copy of points[0]', '  for day from 1 to length of points - 1:', '    a = points[day][0] + max(best[1], best[2])', '    b = points[day][1] + max(best[0], best[2])', '    c = points[day][2] + max(best[0], best[1])', '    best = [a, b, c]', 'answer = the largest total'],
          added: [0, 1, 2, 3, 4, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'Which total is the answer after the last day?',
          answer: 'The largest of the three.',
          choices: [
            { text: 'The largest one', why: 'The plan may end with any activity.', right: true },
            { text: 'The one of the last activity', why: 'Every activity may come last.' },
            { text: 'The sum of all three', why: 'They belong to three different plans.' }
          ],
          code: ['procedure mostPoints(points):', '  best = copy of points[0]', '  for day from 1 to length of points - 1:', '    a = points[day][0] + max(best[1], best[2])', '    b = points[day][1] + max(best[0], best[2])', '    c = points[day][2] + max(best[0], best[1])', '    best = [a, b, c]', '  return max(best[0], max(best[1], best[2]))'],
          added: [7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The plan has only one day. What happens?',
          answer: 'The loop does not run, and the largest of its three values is the answer.',
          choices: [
            { text: 'The best activity of this day wins', why: 'Nothing came before it.', right: true },
            { text: 'The answer is $0$', why: 'The first day already counts.' },
            { text: 'All three values are added', why: 'You do exactly one activity a day.' }
          ],
          code: ['procedure mostPoints(points):', '  best = copy of points[0]', '  for day from 1 to length of points - 1:', '    a = points[day][0] + max(best[1], best[2])', '    b = points[day][1] + max(best[0], best[2])', '    c = points[day][2] + max(best[0], best[1])', '    best = [a, b, c]', '  return max(best[0], max(best[1], best[2]))'],
          added: [1, 7]
        }
      ],
      generateSteps({ points }) {
        const n = points.length;
        const names = ['A', 'B', 'C'];
        const shown = Array.from({ length: n }, () => ['·', '·', '·']);
        const steps = [];
        let asks = 0;
        let best = [...points[0]];
        shown[0] = [...best];
        const push = (o, hot = [], from = []) => steps.push({ items: [], grid: cells([['day', ...names, '', ...names.map((x) => `best ${x}`)], ...points.map((p, d) => [d, ...p, '', ...shown[d]])], hot, from), vars: { a: best[0], b: best[1], c: best[2] }, ...o });
        push({ say: 'Left are the points, right the best totals. On the first day the totals are the points.', pseudoLine: 1, cppLine: 5 }, [[1, 5], [1, 6], [1, 7]]);
        for (let d = 1; d < n; d++) {
          const next = [0, 1, 2].map((x) => points[d][x] + Math.max(...best.filter((_, y) => y !== x)));
          const x = best.indexOf(Math.max(...best));
          const o = { say: `Day ${d}: use the totals of day ${d - 1}.`, pseudoLine: 2, cppLine: 6 };
          if (asks < 3) {
            asks++;
            o.ask = ask(`The totals are ${best.map((v, i) => `${names[i]} ${v}`).join(', ')}. Today ${names[x]} gives ${points[d][x]}. What is the best total that ends with ${names[x]} today?`, [next[x], `The better of the two others, plus ${points[d][x]}.`, true], [best[x] + points[d][x], `Then ${names[x]} would come twice in a row.`], [Math.min(...best.filter((_, y) => y !== x)) + points[d][x], 'Take the better of the two others.'], [next[x] + 1, `Add ${points[d][x]} to the better of the two others.`], [next[x] + 2, `Add ${points[d][x]} to the better of the two others.`]);
          }
          push(o, [], [[d, 5], [d, 6], [d, 7]]);
          next.forEach((v, y) => {
            shown[d][y] = v;
            const m = Math.max(...best.filter((_, z) => z !== y));
            push({ say: `Ending with ${names[y]}: ${points[d][y]} + ${m} = ${v}.`, pseudoLine: [3, 4, 5], cppLine: [7, 8, 9] }, [[d + 1, 5 + y]], [[d + 1, 1 + y], [d, 5 + best.findIndex((w, z) => z !== y && w === m)]]);
          });
          best = next;
          push({ say: `These are the totals up to day ${d}.`, pseudoLine: 6, cppLine: 10 }, [[d + 1, 5], [d + 1, 6], [d + 1, 7]]);
        }
        push({ say: `The largest total is ${Math.max(...best)}.`, pseudoLine: 7, cppLine: 12, result: Math.max(...best) }, [[n, 5 + best.indexOf(Math.max(...best))]]);
        return steps;
      }
    }
  ],
  slips: [
    'Taking the best activity each day whenever it is allowed. A good first choice may block a much better second one.',
    'Writing new totals over old ones before all three are done.',
    'Remembering only one best total.'
  ],
  quiz: [
    {
      q: 'What if there were $10$ activities instead of $3$?',
      choices: [
        { text: 'Keep $10$ totals and take, for each, the best of the other nine', why: 'The idea does not change.', right: true },
        { text: 'The method no longer works', why: 'It only needs more totals.' },
        { text: 'Three totals are still enough', why: 'The last activity can be any of the ten.' }
      ]
    },
    {
      q: 'Why do you not need to know what was done two days ago?',
      choices: [
        { text: 'Only yesterday limits today\'s choice', why: 'And the total already holds all earlier points.', right: true },
        { text: 'Because it was the same activity', why: 'That can be, but it does not matter.' },
        { text: 'Because it gave fewer points', why: 'The points are in the total.' }
      ]
    },
    {
      q: 'Two days have the points $[1, 9, 1]$ and $[1, 10, 1]$. What is the best total?',
      choices: [
        { text: '$11$', why: '$1 + 10$ beats $9 + 1$.', right: true },
        { text: '$19$', why: 'Then B would come twice in a row.' },
        { text: '$10$', why: 'Taking the $9$ first is the trap.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'For each day three totals, each from two numbers.',
    space: '$O(1)$',
    spaceExplain: 'Only the three totals of the last day are kept.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/ninja\'s-training',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/ninjas-training'
  }
};
