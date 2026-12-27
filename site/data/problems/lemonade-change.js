// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure canServe(bills):',
  '  fives = 0, tens = 0',
  '  for each bill in bills:',
  '    if bill == 5: fives = fives + 1',
  '    else if bill == 10:',
  '      if fives == 0: return false',
  '      fives = fives - 1, tens = tens + 1',
  '    else if tens > 0 and fives > 0:',
  '      tens = tens - 1, fives = fives - 1',
  '    else if fives >= 3: fives = fives - 3',
  '    else: return false',
  '  return true'
];

export default {
  slug: 'lemonade-change',
  topic: 'greedy',
  title: 'Lemonade Change',
  summary: 'A glass of lemonade costs $5$. Customers come one after the other, each buys one glass and pays with a bill of $5$, $10$ or $20$. You start without any money. Can you give everyone the right change?',
  defaultInput: { bills: [5, 5, 5, 10, 20, 5, 10] },
  extraInputs: [{ bills: [10] }, { bills: [5, 5, 10, 10, 20] }, { bills: [5, 5, 5, 20] }, { bills: [5] }],
  makeInput() {
    const pick = () => [5, 5, 5, 10, 10, 20][Math.floor(Math.random() * 6)];
    return { bills: [5, 5, ...Array.from({ length: 2 + Math.floor(Math.random() * 4) }, pick)] };
  },
  expected({ bills }) {
    // try every way of giving change
    const go = (i, five, ten) => {
      if (i === bills.length) return true;
      const b = bills[i];
      if (b === 5) return go(i + 1, five + 1, ten);
      if (b === 10) return five > 0 && go(i + 1, five - 1, ten + 1);
      return (five > 0 && ten > 0 && go(i + 1, five - 1, ten - 1)) || (five > 2 && go(i + 1, five - 3, ten));
    };
    return go(0, 0, 0);
  },
  cppTest: [
    '#include <cstdlib>',
    'bool all(vector<int>& b, int i, int f, int t) {',
    '  if (i == (int)b.size()) return true;',
    '  if (b[i] == 5) return all(b, i + 1, f + 1, t);',
    '  if (b[i] == 10) return f > 0 && all(b, i + 1, f - 1, t + 1);',
    '  return (f > 0 && t > 0 && all(b, i + 1, f - 1, t - 1)) || (f > 2 && all(b, i + 1, f - 3, t));',
    '}',
    'int main() {',
    '  int v[4] = {5, 5, 10, 20};',
    '  for (int k = 0; k < 4000; ++k) {',
    '    vector<int> b(rand() % 14);',
    '    for (int& x : b) x = v[rand() % 4];',
    '    if (canServe(b) != all(b, 0, 0, 0)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'There are two ways to give back $15$. One of them is always at least as good. Which one, and why?',
    uses: [
      { title: 'Keep what is most useful', detail: 'A five can always help, a ten only for a twenty. So spend the less useful one first.' },
      { title: 'Vending machines', detail: 'They face the same question: which coins to give back so that enough small ones stay.' }
    ]
  },
  story: {
    title: 'The value of small change',
    text: 'Behind the stand you have a box with bills. Fives are good for everything: they are the change for a ten and part of the change for a twenty. Tens can only be used for a twenty. Twenties are of no use at all. When somebody pays with a twenty, you owe $15$. You could give three fives, or a ten and a five. Give away the ten, for nobody else will need it.'
  },
  guessFirst: {
    question: 'You have $3$ fives and $1$ ten. Someone pays with a twenty. What do you give back?',
    choices: ['A ten and a five', 'Three fives', 'It makes no difference'],
    correctIndex: 0,
    explanation: 'Then two fives are left for later customers. With three fives gone, the next ten could not be changed.'
  },
  onlyOneNote: 'Trying both ways for each twenty would also give the answer, but the number of ways doubles with each twenty.',
  approaches: [
    {
      id: 'tens-first',
      name: 'Give away tens first',
      wasteful: null,
      idea: 'Count your fives and tens. For a ten give a five back. For a twenty give a ten and a five if you can, otherwise three fives.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'bool canServe(vector<int>& bills) {',
        '    int fives = 0;',
        '    int tens = 0;',
        '    for (int bill : bills) {',
        '        if (bill == 5) {',
        '            fives++;',
        '        } else if (bill == 10) {',
        '            if (fives == 0) {',
        '                return false;',
        '            }',
        '            fives--;',
        '            tens++;',
        '        } else if (tens > 0 && fives > 0) {',
        '            tens--;',
        '            fives--;',
        '        } else if (fives >= 3) {',
        '            fives -= 3;',
        '        } else {',
        '            return false;',
        '        }',
        '    }',
        '    return true;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which bill would you rather keep?',
          answer: 'The five. It helps with every kind of change.',
          choices: [
            { text: 'The five', why: 'A ten can only be used for a twenty.', right: true },
            { text: 'The ten', why: 'It is worth more, but fits less often.' },
            { text: 'The twenty', why: 'It is never change for anything.' }
          ],
          code: ['serve everyone in order; keep fives as long as possible'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One customer after the other.',
          choices: [
            { text: 'One round per customer', why: 'They come in a fixed order.', right: true },
            { text: 'One round per kind of bill', why: 'The order of the customers matters.' },
            { text: 'Sort the bills first', why: 'You cannot change who comes when.' }
          ],
          code: ['for each bill: take it and give change'],
          added: [0]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Which three cases are there?',
          answer: 'No change, one five, or $15$.',
          choices: [
            { text: '$5$: nothing back. $10$: a five back. $20$: $15$ back', why: 'Each glass costs $5$.', right: true },
            { text: 'Always give back a five', why: 'For a twenty that is not enough.' },
            { text: 'Give back the bill itself', why: 'Then you earn nothing.' }
          ],
          code: ['for each bill in bills:', '  5: keep it', '  10: give a five', '  20: give 15'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'How many fives and tens you have.',
          choices: [
            { text: '`fives` and `tens`', why: 'Twenties are never given back.', right: true },
            { text: 'The total amount of money', why: 'With a single twenty you are rich but cannot give change.' },
            { text: 'All bills in their order', why: 'Only the numbers matter.' }
          ],
          code: [plan[0], plan[1], plan[2], plan[3], '    10: one five less, one ten more', '    20: give 15', plan[11]],
          added: [0, 1, 4, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'In which order are the two ways for $15$ tried?',
          answer: 'First a ten and a five, then three fives.',
          choices: [
            { text: 'Ten and five first', why: 'It leaves more fives in the box.', right: true },
            { text: 'Three fives first', why: 'Then a later ten may find no five.' },
            { text: 'Whichever, at random', why: 'One of them is never worse.' }
          ],
          code: [...plan.slice(0, 5), plan[6], ...plan.slice(7, 10), plan[11]],
          added: [4, 6, 7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What if there is no way to give change?',
          answer: 'Then the answer is `false` at once.',
          choices: [
            { text: 'Return `false`', why: 'This customer cannot be served, whatever comes later.', right: true },
            { text: 'Skip this customer', why: 'Everyone must be served.' },
            { text: 'Wait for more fives', why: 'The change is due now.' }
          ],
          code: plan,
          added: [5, 10]
        }
      ],
      generateSteps({ bills }) {
        const steps = [];
        let [fives, tens, asks] = [0, 0, 0];
        const push = (i, o) => steps.push({ items: bills.map((val, k) => ({ id: k, val })), active: i === null ? [] : [i], sorted: bills.map((_, k) => k).filter((k) => i !== null && k < i), trays: [{ label: 'fives', items: Array.from({ length: fives }, (_, k) => ({ id: k, val: 5 })), active: [] }, { label: 'tens', items: Array.from({ length: tens }, (_, k) => ({ id: k, val: 10 })), active: [] }], vars: { fives, tens }, ...o });
        push(null, { say: 'The box is empty.', pseudoLine: 1, cppLine: [4, 5] });
        for (let i = 0; i < bills.length; i++) {
          const bill = bills[i];
          const kind = bill === 5 ? 'none' : bill === 10 ? (fives ? 'five' : 'fail') : tens && fives ? 'mixed' : fives >= 3 ? 'three' : 'fail';
          const o = { say: `Customer ${i + 1} pays with ${bill}.`, pseudoLine: 2, cppLine: 6 };
          if (asks < 4 && (bill !== 5 || bills.length === 1)) {
            asks++;
            const what = `${fives} ${fives === 1 ? 'five' : 'fives'} and ${tens} ${tens === 1 ? 'ten' : 'tens'}`;
            if (bill === 5) o.ask = ask('The customer pays with a five. What do you give back?', ['Nothing', 'A glass costs exactly 5.', true], ['A five', 'Then the glass would be free.'], ['It cannot be done', 'The price is paid exactly.']);
            else if (bill === 10) o.ask = ask(`A ten, and the box holds ${what}. What happens?`, ['Give back a five', kind === 'five' ? '10 - 5 = 5.' : 'There is no five in the box.', kind === 'five'], ['It cannot be done', kind === 'five' ? 'There is a five in the box.' : 'You owe a five and have none.', kind === 'fail'], ['Give back nothing', 'You owe 5.']);
            else o.ask = ask(`A twenty, and the box holds ${what}. What do you give back?`, ['A ten and a five', kind === 'mixed' ? 'It keeps more fives for later.' : 'At least one of them is missing.', kind === 'mixed'], ['Three fives', kind === 'mixed' ? 'With a ten and a five, more fives stay.' : kind === 'three' ? 'There is no ten, and three fives make 15.' : 'There are not enough fives.', kind === 'three'], ['It cannot be done', kind === 'fail' ? 'Neither way makes 15.' : 'There is a way to make 15.', kind === 'fail']);
          }
          push(i, o);
          if (kind === 'fail') {
            push(i, { say: 'There is no way to give the right change.', pseudoLine: bill === 10 ? [4, 5] : [7, 9, 10], cppLine: bill === 10 ? [9, 10, 11] : [15, 18, 20, 21], result: false });
            return steps;
          }
          if (kind === 'none') fives++;
          if (kind === 'five') { fives--; tens++; }
          if (kind === 'mixed') { fives--; tens--; }
          if (kind === 'three') fives -= 3;
          push(i, { none: { say: 'Keep the five. Nothing to give back.', pseudoLine: 3, cppLine: [7, 8] }, five: { say: 'Give back a five, keep the ten.', pseudoLine: [4, 6], cppLine: [9, 13, 14] }, mixed: { say: 'Give back a ten and a five.', pseudoLine: [7, 8], cppLine: [15, 16, 17] }, three: { say: 'There is no ten. Give back three fives.', pseudoLine: 9, cppLine: [18, 19] } }[kind]);
        }
        if (!asks) steps.splice(1, 0, { ...steps[0], pseudoLine: 2, cppLine: 6, say: 'All customers pay with a five.', ask: ask('How much change is needed?', ['None', 'A glass costs exactly 5.', true], ['A five for each', 'Then the glasses would be free.'], ['A ten for each', 'Nobody has paid that much.']) });
        push(null, { say: 'Everyone got the right change.', pseudoLine: 11, cppLine: 24, result: true });
        return steps;
      }
    }
  ],
  slips: [
    'Giving three fives although there is a ten.',
    'Comparing only amounts of money. A twenty in the box is no change.',
    'Counting twenties. They are never needed.'
  ],
  quiz: [
    {
      q: 'Why is a ten and a five never worse than three fives?',
      choices: [
        { text: 'The two extra fives can do whatever the ten could', why: 'Where a ten is used, two fives fit too.', right: true },
        { text: 'It is fewer bills', why: 'The number of bills does not matter.' },
        { text: 'Tens are worth less', why: 'Both ways are worth $15$.' }
      ]
    },
    {
      q: 'The first customer pays with a ten. What follows?',
      choices: [
        { text: 'The answer is `false`', why: 'The box is empty at the start.', right: true },
        { text: 'It depends on the others', why: 'The first one must be served first.' },
        { text: 'You keep the ten and owe the five', why: 'The change is due at once.' }
      ]
    },
    {
      q: 'How many twenties can be changed with $4$ fives and $2$ tens, if nobody else comes?',
      choices: [
        { text: '$2$', why: 'Each takes a ten and a five. Then two fives are left, too few for a third.', right: true },
        { text: '$3$', why: 'After two, only $10$ is left in the box.' },
        { text: '$1$', why: 'There are two tens.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'One look at each customer.',
    space: '$O(1)$',
    spaceExplain: 'Two counters.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/lemonade-change',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/greedy/lemonade-change'
  }
};
