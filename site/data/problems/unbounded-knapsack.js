// One labelled row under the stage.
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// A table: plain values in, tiles with fixed ids out.
const cells = (rows, active = [], done = []) => ({ rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active, done });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'unbounded-knapsack',
  topic: 'dp',
  title: 'Unbounded knapsack',
  summary: 'There are several kinds of things, each with a weight and a value, and as many copies of each as you like. Fill a bag that holds a given weight so that the total value is as large as possible.',
  defaultInput: { weight: [2, 4, 6], value: [5, 11, 13], room: 8 },
  extraInputs: [{ weight: [5], value: [9], room: 4 }, { weight: [1, 3], value: [1, 5], room: 7 }, { weight: [3, 5], value: [4, 7], room: 0 }],
  makeInput() {
    const weight = [2, 3, 5].map((w) => w + Math.floor(Math.random() * 2));
    return { weight, value: weight.map((w) => w * 2 + Math.floor(Math.random() * 6)), room: 6 + Math.floor(Math.random() * 3) };
  },
  expected({ weight, value, room }) {
    const go = (i, left) => {
      if (i === weight.length) return 0;
      let best = 0;
      for (let c = 0; c * weight[i] <= left; c++) best = Math.max(best, c * value[i] + go(i + 1, left - c * weight[i]));
      return best;
    };
    return go(0, room);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <functional>',
    'int main() {',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = 1 + rand() % 4, room = rand() % 25;',
    '    vector<int> w(n), v(n);',
    '    for (int i = 0; i < n; ++i) { w[i] = 1 + rand() % 9; v[i] = rand() % 30; }',
    '    function<int(int, int)> go = [&](int i, int left) {',
    '      if (i == n) return 0;',
    '      int b = 0;',
    '      for (int c = 0; c * w[i] <= left; ++c) b = max(b, c * v[i] + go(i + 1, left - c * w[i]));',
    '      return b;',
    '    };',
    '    if (bestValue(w, v, room) != go(0, room)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'In a shop with full shelves you may take the same thing again and again. Does that make packing harder or easier?',
    uses: [
      { title: 'Cutting material', detail: 'A long board is cut into pieces of a few lengths, as many of each as you like.' },
      { title: 'Filling time', detail: 'A programme of ten minutes is filled with clips that may be repeated.' }
    ]
  },
  story: {
    title: 'The last thing you put in',
    text: 'Think of a bag with room $r$ that is packed in the best way. Take out one thing of weight $w$. What stays is a best packing for room $r - w$, where every kind is still allowed. So for each room, try each kind as the last thing. Going from small rooms to large ones, every answer you need is there already.'
  },
  guessFirst: {
    question: 'The best value for room $6$ is $16$. A thing with weight $4$ and value $11$ goes on top. What do you get, and for which room?',
    choices: ['$16$ for room $10$', '$27$ for room $10$', '$27$ for room $6$'],
    correctIndex: 1,
    explanation: 'The values add up, $16 + 11$, and so do the weights, $6 + 4$.'
  },
  onlyOneNote: 'For the bag with one copy of each thing, several ways are compared in 0 and 1 Knapsack. Here only the direction of the loop is new, so one way is enough.',
  approaches: [
    {
      id: 'each-room',
      name: 'Find the best value for each room',
      wasteful: null,
      idea: 'For each room from $1$ up to the full size, try every kind as the last thing and keep the best value.',
      hasCallStack: false,
      pseudo: [
        'procedure bestValue(weight, value, room):',
        '  best = array of size room + 1 filled with 0',
        '  for r from 1 to room:',
        '    for i from 0 to length of weight - 1:',
        '      if weight[i] <= r:',
        '        with = best[r - weight[i]] + value[i]',
        '        if with > best[r]:',
        '          best[r] = with',
        '  return best[room]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int bestValue(const vector<int>& weight, const vector<int>& value, int room) {',
        '    vector<int> best(room + 1, 0);',
        '    for (int r = 1; r <= room; r++) {',
        '        for (int i = 0; i < (int)weight.size(); i++) {',
        '            if (weight[i] <= r) {',
        '                int with = best[r - weight[i]] + value[i];',
        '                if (with > best[r]) {',
        '                    best[r] = with;',
        '                }',
        '            }',
        '        }',
        '    }',
        '    return best[room];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you want to know for each room $r$?',
          answer: 'The largest value that fits into a bag of this size.',
          choices: [
            { text: 'The best value for room $r$', why: 'The answer is the entry for the full bag.', right: true },
            { text: 'How many things fit in', why: 'Only the value counts.' },
            { text: 'Which thing is best per weight', why: 'It may leave a gap that other things would fill.' }
          ],
          code: ['best[r] = largest value that fits into room r'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'In which order do you fill the table?',
          answer: 'From small rooms to large ones.',
          choices: [
            { text: '$r = 1, 2, 3, \\ldots$', why: 'Taking out one thing always leads to a smaller room.', right: true },
            { text: 'From the full bag downwards', why: 'The smaller rooms would not be known yet.' },
            { text: 'In the order of the things', why: 'That is also possible, but then you still go upwards through the rooms.' }
          ],
          code: ['best of an empty room = 0', 'for each room r from 1 to the full size: find its best value'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What do you try for one room $r$?',
          answer: 'Each kind as the last thing, on top of the best packing for the rest.',
          choices: [
            { text: '`best[r - weight[i]] + value[i]` for every kind that fits', why: 'Every packing that is not empty has some last thing.', right: true },
            { text: 'Only the most valuable kind', why: 'Several smaller things can be worth more.' },
            { text: '`best[r - 1]` plus the value of a kind', why: 'The kind takes away its own weight, not $1$.' }
          ],
          code: ['best of an empty room = 0', 'for each room r from 1 to the full size:', '  for each kind that fits: best[r] = max(best[r], best[r - its weight] + its value)'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How many copies of a kind have been used. Do you need to know?',
          answer: 'It is not needed. There are always enough copies.',
          choices: [
            { text: 'Only the best value per room is needed', why: 'The rest of the bag may use the same kind again.', right: true },
            { text: 'One counter for each kind', why: 'That would matter only if copies were limited.' },
            { text: 'A table for each kind', why: 'One row is enough here.' }
          ],
          code: ['procedure bestValue(weight, value, room):', '  best = array of size room + 1 filled with 0', 'for each room r: try each kind that fits as the last thing; keep the best value'],
          added: [0, 1, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'A kind is heavier than the room. What do you do?',
          answer: 'Skip it for this room.',
          choices: [
            { text: 'Leave it out, it may fit into a larger room', why: 'Otherwise you would read outside the table.', right: true },
            { text: 'Stop trying kinds', why: 'A later kind can be lighter.' },
            { text: 'Cut it', why: 'Only whole things count.' }
          ],
          code: ['procedure bestValue(weight, value, room):', '  best = array of size room + 1 filled with 0', '  for r from 1 to room:', '    for i from 0 to length of weight - 1:', '      if weight[i] <= r:', '        with = best[r - weight[i]] + value[i]', '        if with > best[r]:', '          best[r] = with', '  return best[room]'],
          added: [2, 3, 4, 5, 6, 7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Nothing fits into a room. What is its value?',
          answer: '$0$, as set at the beginning.',
          choices: [
            { text: '$0$', why: 'The bag may stay empty.', right: true },
            { text: '$-1$', why: 'An empty bag is allowed.' },
            { text: 'The value of the lightest thing', why: 'It does not fit.' }
          ],
          code: ['procedure bestValue(weight, value, room):', '  best = array of size room + 1 filled with 0', '  for r from 1 to room:', '    for i from 0 to length of weight - 1:', '      if weight[i] <= r:', '        with = best[r - weight[i]] + value[i]', '        if with > best[r]:', '          best[r] = with', '  return best[room]'],
          added: [1]
        }
      ],
      generateSteps({ weight, value, room }) {
        const best = Array(room + 1).fill(0);
        const steps = [];
        let asks = 0;
        const kinds = weight.map((w, i) => `${w} kg: ${value[i]}`);
        const push = (o, hot = [], from = [], i = []) => steps.push({ items: [], grid: cells([best.map((_, r) => r), best], hot.map((r) => [1, r]), from.map((r) => [1, r])), trays: [tray('kinds', kinds, i)], ...o });
        push({ say: 'On top is the room in the bag, below it the best value. With nothing inside, it is 0 everywhere.', pseudoLine: 1, cppLine: 4 });
        for (let r = 1; r <= room; r++) {
          const list = weight.map((w, i) => ({ i, w, v: w <= r ? best[r - w] + value[i] : -1 })).filter((x) => x.v >= 0);
          if (!list.length) {
            push({ say: `Room ${r}: no kind fits. The value stays 0.`, pseudoLine: [3, 4], cppLine: [6, 7] }, [r]);
            continue;
          }
          const top = list.reduce((a, b) => (b.v > a.v ? b : a));
          const o = { say: `Room ${r}: ${list.length === 1 ? '1 kind fits' : `${list.length} kinds fit`}.`, pseudoLine: 2, cppLine: 5 };
          if (asks < 4 && list.length > 1) {
            asks++;
            o.ask = ask(`Room ${r}. ${list.map((x) => `With ${x.w} kg last: best[${r - x.w}] + ${value[x.i]} = ${best[r - x.w]} + ${value[x.i]}`).join('. ')}. What is best[${r}]?`, [top.v, 'Keep the largest sum.', true], ...list.map((x) => [x.v, 'There is a larger sum.']), [value[top.i], 'The rest of the room is worth something too.'], [top.v + 1, 'Compare the sums.'], [top.v + 2, 'Compare the sums.']);
          }
          push(o, [r], list.map((x) => r - x.w), list.map((x) => x.i));
          best[r] = Math.max(0, top.v);
          push({ say: `Best with ${top.w} kg as the last thing: ${best[r - top.w]} + ${value[top.i]} = ${best[r]}.`, pseudoLine: [6, 7], cppLine: [9, 10] }, [r], [r - top.w], [top.i]);
        }
        push({ say: `The full bag of ${room} kg can hold a value of ${best[room]}.`, pseudoLine: 8, cppLine: 15, result: best[room] }, [room]);
        return steps;
      }
    }
  ],
  slips: [
    'Always taking the kind with the best value per weight.',
    'Going from large rooms to small ones. Then each kind would be used at most once, as in the other knapsack.',
    'Reading `best[r - weight[i]]` when the thing does not fit.'
  ],
  quiz: [
    {
      q: 'What is the difference to the bag with one copy of each thing?',
      choices: [
        { text: 'After taking a thing, the same kind may be taken again', why: 'In the table: you may use values that already contain this kind.', right: true },
        { text: 'The bag may be heavier', why: 'The limit is the same.' },
        { text: 'Values may not repeat', why: 'Values can be anything.' }
      ]
    },
    {
      q: 'The room is $10$. Kinds: weight $6$ with value $13$, weight $5$ with value $10$. What is best?',
      choices: [
        { text: '$20$', why: 'Two of the second kind fill the bag.', right: true },
        { text: '$13$', why: 'This kind is better per weight, but it leaves $4$ empty.' },
        { text: '$23$', why: 'Both together weigh $11$.' }
      ]
    },
    {
      q: 'Can `best[r]` be smaller than `best[r - 1]`?',
      choices: [
        { text: 'It cannot, in this version', why: 'What fits into the smaller room also fits into the larger one, even if a gap remains.', right: true },
        { text: 'It can', why: 'More room never hurts.' },
        { text: 'Only if a kind has weight $1$', why: 'The values never fall in any case.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot room)$',
    timeExplain: 'For each room, all $n$ kinds are tried.',
    space: '$O(room)$',
    spaceExplain: 'One value for each room.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/unbounded-knapsack',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/unbounded-knapsack'
  }
};
