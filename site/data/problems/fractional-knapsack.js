// One labelled row under the stage.
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'fractional-knapsack',
  topic: 'greedy',
  title: 'Fractional Knapsack',
  summary: 'A bag can carry a limited weight. Each item has a value and a weight, and you may take a part of an item for the same part of its value. What is the largest value you can carry?',
  defaultInput: { value: [60, 100, 120, 30], weight: [10, 20, 30, 10], room: 45 },
  extraInputs: [{ value: [10], weight: [4], room: 2 }, { value: [5, 6], weight: [1, 1], room: 9 }],
  makeInput() {
    const n = 3 + Math.floor(Math.random() * 3);
    const weight = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 9));
    const value = weight.map((w) => w * (1 + Math.floor(Math.random() * 9)) + Math.floor(Math.random() * 3));
    return { value, weight, room: 4 + Math.floor(Math.random() * 18) };
  },
  expected({ value, weight, room }) {
    // price per unit is the same for a whole item, so fill the room one hundredth part of a unit at a time
    const units = value.flatMap((v, i) => Array.from({ length: weight[i] }, () => v / weight[i])).sort((a, b) => b - a);
    return Math.round(units.slice(0, room).reduce((a, b) => a + b, 0) * 100 + 1e-6) / 100;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <cmath>',
    'int main() {',
    '  auto ref = [](const vector<int>& v, const vector<int>& w, int room) {',
    '    vector<double> u;',
    '    for (int i = 0; i < (int)v.size(); ++i) for (int k = 0; k < w[i]; ++k) u.push_back((double)v[i] / w[i]);',
    '    sort(u.rbegin(), u.rend());',
    '    double t = 0;',
    '    for (int i = 0; i < min(room, (int)u.size()); ++i) t += u[i];',
    '    return t;',
    '  };',
    '  if (fabs(mostValue({60, 100, 120}, {10, 20, 30}, 50) - 240) > 1e-6) return 1;',
    '  if (fabs(mostValue({10}, {4}, 2) - 5) > 1e-6) return 1;',
    '  if (mostValue({10}, {4}, 0) != 0) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = 1 + rand() % 8;',
    '    vector<int> v(n), w(n);',
    '    for (int i = 0; i < n; ++i) { v[i] = rand() % 60; w[i] = 1 + rand() % 12; }',
    '    int room = rand() % 50;',
    '    if (fabs(mostValue(v, w, room) - ref(v, w, room)) > 1e-6) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'When you may cut things, only one number per item counts: how much value a single kilo of it carries.',
    uses: [
      { title: 'Loading a truck with sand and gravel', detail: 'Goods that can be poured are loaded by value per ton until the truck is full.' },
      { title: 'Spending limited time', detail: 'If tasks can be left half done and pay by the hour, do the best paid hour first.' }
    ]
  },
  story: {
    title: 'Why cutting makes it easy',
    text: 'In the ordinary knapsack an item goes in whole or not at all. Then a small gap may stay empty, and it can be better to leave out the item with the best price per kilo. Here no gap ever stays: the last item is cut to fill it. So each kilo of room can be given to the best stuff that is left, and that settles the matter.'
  },
  guessFirst: {
    question: 'Item A is worth $100$ and weighs $20$. Item B is worth $60$ and weighs $10$. The bag carries $10$. What is best?',
    choices: ['Half of A', 'All of B', 'Both are the same'],
    correctIndex: 1,
    explanation: 'A is worth $5$ for each unit of weight, B is worth $6$. Half of A brings $50$, all of B brings $60$.'
  },
  onlyOneNote: 'Trying all parts of all items is endless. Sorting by value per weight leaves nothing to decide.',
  approaches: [
    {
      id: 'best-rate',
      name: 'Best value per weight first',
      wasteful: null,
      idea: 'Work out value divided by weight for each item and sort by it, best first. Take whole items while they fit. Cut the first one that does not, and stop.',
      hasCallStack: false,
      pseudo: [
        'procedure mostValue(value, weight, room):',
        '  order = item numbers, sorted by value / weight, largest first',
        '  total = 0',
        '  for each i in order:',
        '    if weight[i] <= room:',
        '      total = total + value[i]',
        '      room = room - weight[i]',
        '    else:',
        '      total = total + value[i] * room / weight[i]',
        '      break',
        '  return total'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'double mostValue(const vector<int>& value, const vector<int>& weight, int room) {',
        '    vector<int> order;',
        '    for (int i = 0; i < (int)value.size(); i++) {',
        '        order.push_back(i);',
        '    }',
        '    sort(order.begin(), order.end(), [&](int a, int b) { return (long long) value[a] * weight[b] > (long long) value[b] * weight[a]; });',
        '    double total = 0;',
        '    for (int i : order) {',
        '        if (weight[i] <= room) {',
        '            total += value[i];',
        '            room -= weight[i];',
        '        } else {',
        '            total += (double) value[i] * room / weight[i];',
        '            break;',
        '        }',
        '    }',
        '    return total;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You may fill one kilo of the bag with any item you like. Which one do you choose?',
          answer: 'The one with the largest value for a single kilo.',
          choices: [
            { text: 'The one with the most value per kilo', why: 'You pay with room, so buy the most value for it.', right: true },
            { text: 'The one with the largest value', why: 'It may be very heavy.' },
            { text: 'The lightest one', why: 'It may be worth almost nothing.' }
          ],
          code: ['fill the bag with the best value per weight first'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Take the next item in the order of value per weight, as long as there is room.',
          choices: [
            { text: 'Taking the next best item', why: 'The order is fixed before the loop starts.', right: true },
            { text: 'Sorting again after each item', why: 'The value per weight of the others does not change.' },
            { text: 'Trying all pairs of items', why: 'The order already decides.' }
          ],
          code: ['sort the items by value / weight, best first', 'for each item in this order:', '  take as much of it as fits'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The next item weighs $8$ and there is room for $12$. How much of it do you take?',
          answer: 'All of it. $4$ units of room stay.',
          choices: [
            { text: 'The whole item', why: 'Nothing better is left, and it fits.', right: true },
            { text: 'Half of it, to leave room for others', why: 'The others are worth less per unit.' },
            { text: '$12$ units of it', why: 'There are only $8$.' }
          ],
          code: ['sort the items by value / weight, best first', 'for each item in this order:', '  if it fits, take all of it', '  else take the part that fits'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What changes while you fill the bag?',
          answer: 'The value collected and the room that is left.',
          choices: [
            { text: '`total` and `room`', why: 'They are all you need for the next decision.', right: true },
            { text: 'The value of the items', why: 'These stay as given.' },
            { text: 'The order of the items', why: 'It was fixed at the start.' }
          ],
          code: ['procedure mostValue(value, weight, room):', '  order = item numbers, sorted by value / weight, largest first', '  total = 0', '  for each i in order:', '    if weight[i] <= room:', '      total = total + value[i]', '      room = room - weight[i]', '  else take the part that fits'],
          added: [0, 1, 2, 3, 4, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: '$5$ units of room are left, and the next item is worth $120$ and weighs $30$. How much value do you add?',
          answer: '$120 \\times 5 / 30 = 20$.',
          choices: [
            { text: '$20$', why: 'One sixth of the weight carries one sixth of the value.', right: true },
            { text: '$120$', why: 'Only a part of the item fits.' },
            { text: '$24$', why: 'That is $120 / 5$, but the value must be shared over $30$ units.' }
          ],
          code: ['procedure mostValue(value, weight, room):', '  order = item numbers, sorted by value / weight, largest first', '  total = 0', '  for each i in order:', '    if weight[i] <= room:', '      total = total + value[i]', '      room = room - weight[i]', '    else:', '      total = total + value[i] * room / weight[i]', '      break', '  return total'],
          added: [7, 8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'After an item has been cut, why can you stop?',
          answer: 'The bag is full. Nothing more fits.',
          choices: [
            { text: 'The bag is exactly full', why: 'The cut part was made to fill the last bit of room.', right: true },
            { text: 'All items have been used', why: 'Others may be left, but there is no room.' },
            { text: 'The next items are worth nothing', why: 'They may be worth a lot, only less per unit.' }
          ],
          code: ['procedure mostValue(value, weight, room):', '  order = item numbers, sorted by value / weight, largest first', '  total = 0', '  for each i in order:', '    if weight[i] <= room:', '      total = total + value[i]', '      room = room - weight[i]', '    else:', '      total = total + value[i] * room / weight[i]', '      break', '  return total'],
          added: [8, 9]
        }
      ],
      generateSteps({ value, weight, room: given }) {
        const order = value.map((_, i) => i).sort((a, b) => value[b] / weight[b] - value[a] / weight[a]);
        const steps = [];
        const round = (x) => Math.round(x * 100 + 1e-6) / 100;
        let room = given;
        let total = 0;
        let asks = 0;
        const bag = [];
        const push = (k, o) => steps.push({
          items: order.map((i) => ({ id: i, val: value[i] })), special: Object.fromEntries(order.map((i, j) => [j, `${weight[i]} kg`])), sorted: order.map((_, j) => j).filter((j) => j < k),
          trays: [tray('value per kg', order.map((i) => round(value[i] / weight[i])), k < order.length ? [k] : []), tray('in the bag', bag)], vars: { room, total: round(total) }, ...o
        });
        push(0, { say: `The bag holds ${given} kg. The tiles show the values, sorted by value per kg.`, pseudoLine: [1, 2], cppLine: [5, 6, 7, 9, 10] });
        for (let k = 0; k < order.length; k++) {
          const i = order[k];
          const whole = weight[i] <= room;
          if (asks < 3 && (!whole || k < 2)) {
            asks++;
            const part = round((value[i] * room) / weight[i]);
            push(k, {
              say: `The next item is worth ${value[i]} and weighs ${weight[i]} kg. There is room for ${room} kg.`, active: [k], pseudoLine: 3, cppLine: 11,
              ask: ask(`An item is worth ${value[i]} and weighs ${weight[i]} kg. Room is left for ${room} kg. How much value do you add?`,
                whole ? [`${value[i]}`, 'It fits as a whole.', true] : [`${part}`, room ? `${room} of its ${weight[i]} kg fit, and they carry that part of the value.` : 'The bag is full.', true],
                whole ? [`${round(value[i] / weight[i])}`, 'That is the value of a single kg.'] : [`${value[i]}`, 'The whole item does not fit.'],
                [`${round(value[i] / 2)}`, whole ? 'There is no reason to leave a part of it behind.' : 'The part depends on the room that is left.'],
                ['0', whole ? 'It fits, and it is the best that is left.' : 'You may take a part of it.'])
            });
          }
          if (whole) {
            room -= weight[i];
            total += value[i];
            bag.push(`${weight[i]} kg`);
            push(k + 1, { say: `Take all of it. The total is ${round(total)}, and room for ${room} kg is left.`, active: [k], pseudoLine: [4, 5, 6], cppLine: [12, 13, 14] });
          } else {
            const add = (value[i] * room) / weight[i];
            total += add;
            if (room) bag.push(`${room} of ${weight[i]} kg`);
            const had = room;
            room = 0;
            push(k + 1, { say: had ? `Only ${had} of its ${weight[i]} kg fit. They are worth ${round(add)}. The bag is full.` : 'The bag is full already. Nothing more fits.', active: [k], pseudoLine: [7, 8, 9], cppLine: [15, 16, 17] });
            break;
          }
        }
        push(order.length, { say: `The largest value is ${round(total)}.`, pseudoLine: 10, cppLine: 20, result: round(total) });
        return steps;
      }
    }
  ],
  slips: [
    'Sorting by value or by weight alone. Only their ratio tells what a unit of room is worth.',
    'Dividing whole numbers in C++, so that the part of the value is rounded down.',
    'Using this method when items cannot be cut. Then it can give a wrong answer.'
  ],
  quiz: [
    {
      q: 'An item is worth $40$ and weighs $8$. How much does a quarter of it bring?',
      choices: [
        { text: '$10$', why: 'A quarter of the weight carries a quarter of the value.', right: true },
        { text: '$5$', why: 'That is the value of one unit of weight.' },
        { text: '$20$', why: 'That is half of it.' }
      ]
    },
    {
      q: 'All items together weigh less than the bag can carry. What is the answer?',
      choices: [
        { text: 'The sum of all values', why: 'Everything fits, so nothing is cut.', right: true },
        { text: 'The value of the best item', why: 'There is room for the others too.' },
        { text: 'It depends on the order', why: 'If everything goes in, the order has no effect.' }
      ]
    },
    {
      q: 'Items cannot be cut. The bag holds $10$. A is worth $7$ and weighs $6$, B and C are worth $5$ and weigh $5$ each. What does "best rate first" bring?',
      choices: [
        { text: '$7$, although $10$ would be possible', why: 'A has the best rate but leaves 4 units empty. B and C fill the bag.', right: true },
        { text: '$10$, the best answer', why: 'The rule takes A first, and then nothing else fits.' },
        { text: '$12$', why: 'A and B weigh 11 together, which is too much.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log n)$',
    timeExplain: 'Sorting the $n$ items takes the most time.',
    space: '$O(n)$',
    spaceExplain: 'The order of the items is stored.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/fractional-knapsack',
    blog: null
  }
};
