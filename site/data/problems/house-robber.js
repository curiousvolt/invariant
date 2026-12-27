const tiles = (list) => list.map((val, id) => ({ id, val }));

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'house-robber',
  topic: 'dp',
  title: 'House Robber (Houses in a Circle)',
  summary: 'Houses stand in a circle, each with some money. You may not take from two neighbouring houses, and the first and the last house are neighbours too. How much money can you take at most?',
  defaultInput: { money: [6, 7, 1, 30, 8, 2, 4] },
  extraInputs: [{ money: [5] }, { money: [2, 3, 2] }, { money: [4, 9] }],
  makeInput() {
    return { money: Array.from({ length: 5 + Math.floor(Math.random() * 3) }, () => 1 + Math.floor(Math.random() * 20)) };
  },
  expected({ money }) {
    const n = money.length;
    let best = 0;
    for (let m = 0; m < 1 << n; m++) {
      const on = (i) => (m >> (i % n)) & 1;
      if (n > 1 && money.some((_, i) => on(i) && on(i + 1))) continue;
      best = Math.max(best, money.reduce((s, x, i) => s + (on(i) ? x : 0), 0));
    }
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = 1 + rand() % 11, want = 0;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = rand() % 50;',
    '    for (int m = 0; m < (1 << n); ++m) {',
    '      bool ok = true;',
    '      int s = 0;',
    '      for (int i = 0; i < n; ++i) if ((m >> i) & 1) {',
    '        s += a[i];',
    '        if (n > 1 && ((m >> ((i + 1) % n)) & 1)) ok = false;',
    '      }',
    '      if (ok) want = max(want, s);',
    '    }',
    '    if (mostMoney(a) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'In a row it was easy: take a house or leave it. But now the row bites its own tail.',
    uses: [
      { title: 'Shifts', detail: 'Nobody works two days in a row, and Sunday is followed by Monday again.' },
      { title: 'Round tables', detail: 'Choose guests for a talk so that no two of them sit side by side.' }
    ]
  },
  story: {
    title: 'Cut the circle open',
    text: 'The circle adds just one new rule: the first and the last house are not both allowed. So at least one of them stays untouched. If the last one does, you have a plain row without it. If the first one does, you have a plain row without that. Solve both rows as before and take the better answer.'
  },
  guessFirst: {
    question: 'Which two rows cover every allowed choice for houses $0$ to $5$ in a circle?',
    choices: ['$0$ to $2$ and $3$ to $5$', '$0$ to $4$ and $1$ to $5$', '$0$ to $5$ and $1$ to $4$'],
    correctIndex: 1,
    explanation: 'One row leaves out the last house, the other the first. Any allowed choice fits into at least one of them.'
  },
  onlyOneNote: 'The row itself is solved as in Maximum Sum of Non-Adjacent Elements. The new idea is the cut, and there is one way to make it.',
  approaches: [
    {
      id: 'two-rows',
      name: 'Solve two rows',
      wasteful: null,
      idea: 'Find the best sum for the row without the last house and for the row without the first. The larger one is the answer.',
      hasCallStack: false,
      pseudo: [
        'procedure bestRow(money, from, to):',
        '  before = 0',
        '  best = 0',
        '  for i from from to to:',
        '    take = before + money[i]',
        '    before = best',
        '    if take > best:',
        '      best = take',
        '  return best',
        'procedure mostMoney(money):',
        '  n = length of money',
        '  if n == 1:',
        '    return money[0]',
        '  a = bestRow(money, 0, n - 2)',
        '  b = bestRow(money, 1, n - 1)',
        '  return max(a, b)'
      ],
      cpp: [
        '#include <algorithm>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int bestRow(const vector<int>& money, int from, int to) {',
        '    int before = 0;',
        '    int best = 0;',
        '    for (int i = from; i <= to; i++) {',
        '        int take = before + money[i];',
        '        before = best;',
        '        if (take > best) {',
        '            best = take;',
        '        }',
        '    }',
        '    return best;',
        '}',
        '',
        'int mostMoney(const vector<int>& money) {',
        '    int n = money.size();',
        '    if (n == 1) {',
        '        return money[0];',
        '    }',
        '    int a = bestRow(money, 0, n - 2);',
        '    int b = bestRow(money, 1, n - 1);',
        '    return max(a, b);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does the circle forbid that a row allows?',
          answer: 'Taking both the first and the last house.',
          choices: [
            { text: 'First and last together', why: 'So one of the two always stays untouched.', right: true },
            { text: 'Taking the first house', why: 'It may be taken if the last one is not.' },
            { text: 'Taking more than half of the money', why: 'The rule speaks only of neighbours.' }
          ],
          code: ['circle = the row without the last house, or the row without the first'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What has to be done twice?',
          answer: 'Find the best sum of a plain row.',
          choices: [
            { text: 'Solve a row, once without the last and once without the first house', why: 'The better one wins.', right: true },
            { text: 'Go round the circle two times', why: 'The second trip would bring nothing new.' },
            { text: 'Sort the houses, once up and once down', why: 'Neighbours would get lost.' }
          ],
          code: ['a = best sum of houses 0 to n - 2', 'b = best sum of houses 1 to n - 1', 'answer = the larger one'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You are at house $i$ in a row. What are the two choices?',
          answer: 'Leave it and keep the best so far, or take it and add it to the best before the neighbour.',
          choices: [
            { text: '`best`, or `before + money[i]`', why: '`before` is the best sum that does not use the neighbour.', right: true },
            { text: '`best + money[i]`, always', why: 'The neighbour may be in that sum.' },
            { text: 'Take it if it holds more than its neighbour', why: 'Two small houses on both sides may be worth more.' }
          ],
          code: ['for each house of the row:', '  take = before + its money', '  before = best; best = the larger of best and take'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you remember while you walk along a row?',
          answer: 'Two numbers: the best sum so far, and the best sum one house earlier.',
          choices: [
            { text: '`best` and `before`', why: 'Older sums are never needed again.', right: true },
            { text: 'Which houses were taken', why: 'Only the sum is asked.' },
            { text: 'A table with all sums', why: 'It works, but two numbers are enough.' }
          ],
          code: ['procedure bestRow(money, from, to):', '  before = 0', '  best = 0', '  for i from from to to:', '    take = before + money[i]', '    before = best', '    if take > best:', '      best = take', '  return best', 'a = best row without the last house; b = best row without the first; take the larger'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'The houses $0$ and $n - 1$ both hold very much. What does the method do?',
          answer: 'It takes only one of them.',
          choices: [
            { text: 'Each row holds only one of the two', why: 'So they can never come together.', right: true },
            { text: 'It takes both, since it is worth it', why: 'They are neighbours in the circle.' },
            { text: 'It takes neither', why: 'The best row will take one if that pays.' }
          ],
          code: ['procedure bestRow(money, from, to):', '  before = 0', '  best = 0', '  for i from from to to:', '    take = before + money[i]', '    before = best', '    if take > best:', '      best = take', '  return best', 'procedure mostMoney(money):', '  n = length of money', '  if n == 1:', '    return money[0]', '  a = bestRow(money, 0, n - 2)', '  b = bestRow(money, 1, n - 1)', '  return max(a, b)'],
          added: [9, 10, 11, 12, 13, 14, 15]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'There is only one house. Why is that a special case?',
          answer: 'Leaving out the first or the last would leave nothing.',
          choices: [
            { text: 'Both rows would be empty', why: 'So give its money back at once.', right: true },
            { text: 'It is its own neighbour and may not be taken', why: 'It may be taken.' },
            { text: 'The rows would be too long', why: 'They would be empty.' }
          ],
          code: ['procedure bestRow(money, from, to):', '  before = 0', '  best = 0', '  for i from from to to:', '    take = before + money[i]', '    before = best', '    if take > best:', '      best = take', '  return best', 'procedure mostMoney(money):', '  n = length of money', '  if n == 1:', '    return money[0]', '  a = bestRow(money, 0, n - 2)', '  b = bestRow(money, 1, n - 1)', '  return max(a, b)'],
          added: [11, 12]
        }
      ],
      generateSteps({ money }) {
        const n = money.length;
        const steps = [];
        let asks = 0;
        const names = ['without the last house', 'without the first house'];
        const push = (o, vars, from, to, hot = []) => steps.push({ items: tiles(money), active: hot, dimmed: money.map((_, i) => i).filter((i) => i < from || i > to), vars, ...o });
        if (n === 1) {
          push({ say: `There is one house. Take its ${money[0]}.`, pseudoLine: [10, 11, 12], cppLine: [18, 19, 20], result: money[0] }, {}, 0, 0, [0]);
          return steps;
        }
        push({ say: 'The first and the last house are neighbours. So solve two rows.', pseudoLine: [10, 11, 12], cppLine: [18, 19, 20] }, {}, 0, n - 1);
        const sums = [];
        [[0, n - 2], [1, n - 1]].forEach(([from, to], r) => {
          let before = 0;
          let best = 0;
          push({ say: `Row ${r + 1}: houses ${from} to ${to}, ${names[r]}.`, ...(r ? { pseudoLine: 14, cppLine: 23 } : { pseudoLine: 13, cppLine: 22 }) }, { before, best }, from, to);
          for (let i = from; i <= to; i++) {
            const take = before + money[i];
            const o = { say: `House ${i} holds ${money[i]}.`, pseudoLine: [3, 4], cppLine: [7, 8] };
            if (asks < 4 && i >= from + 2 && (r === 0 ? asks < 2 : true)) {
              asks++;
              o.ask = ask(`before = ${before}, best = ${best}, and house ${i} holds ${money[i]}. What is the best sum now?`, [Math.max(best, take), take > best ? `Taking it gives ${before} + ${money[i]} = ${take}.` : `Taking it gives only ${take}.`, true], [take > best ? best : take, take > best ? 'Taking the house is better.' : 'Leaving the house is better.'], [best + money[i], 'That sum may hold the neighbour.'], [best + money[i] + 1, 'That sum may hold the neighbour.']);
            }
            push(o, { before, best }, from, to, [i]);
            before = best;
            best = Math.max(best, take);
            push({ say: best === take && take > before ? `Take it: ${take}.` : `Leave it, for taking it gives ${take}. The best stays ${best}.`, pseudoLine: [5, 6, 7], cppLine: [9, 10, 11] }, { before, best }, from, to, [i]);
          }
          sums.push(best);
        });
        push({ say: `The rows give ${sums[0]} and ${sums[1]}. The answer is ${Math.max(...sums)}.`, pseudoLine: 15, cppLine: 24, result: Math.max(...sums) }, { a: sums[0], b: sums[1] }, 0, n - 1);
        return steps;
      }
    }
  ],
  slips: [
    'Solving the row once and then subtracting the first or the last house.',
    'Forgetting the case with one house.',
    'Taking every second house. The best choice may skip two houses in a row.'
  ],
  quiz: [
    {
      q: 'Does a row without the last house have to use the first house?',
      choices: [
        { text: 'It does not', why: 'It only may. The walk decides.', right: true },
        { text: 'It does', why: 'The rows only say what is allowed.' },
        { text: 'Only if the first house holds the most', why: 'Even then a neighbour choice may be better.' }
      ]
    },
    {
      q: 'An allowed choice uses neither the first nor the last house. Is it covered?',
      choices: [
        { text: 'By both rows', why: 'That does no harm, since you take the larger answer.', right: true },
        { text: 'By none', why: 'Both rows hold all houses in the middle.' },
        { text: 'Only by the first row', why: 'The second one holds the middle as well.' }
      ]
    },
    {
      q: 'What is the answer for the houses $[2, 3, 2]$?',
      choices: [
        { text: '$3$', why: 'The two houses with $2$ are neighbours in the circle.', right: true },
        { text: '$4$', why: 'That would be right for a row.' },
        { text: '$5$', why: 'Neighbours may not be taken together.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Two walks along a row.',
    space: '$O(1)$',
    spaceExplain: 'Two numbers for each walk.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/house-robber',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/house-robber-ii'
  }
};
