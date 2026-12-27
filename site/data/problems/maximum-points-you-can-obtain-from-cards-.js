const tiles = (list) => list.map((val, id) => ({ id, val }));

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'maximum-points-you-can-obtain-from-cards-',
  topic: 'sliding-window',
  title: 'Maximum Points You Can Obtain from Cards',
  summary: 'Cards with points lie in a row. You take exactly $k$ cards, always from the left end or the right end. What is the largest sum you can get?',
  defaultInput: { cards: [5, 4, 1, 8, 7, 1, 3], k: 3 },
  extraInputs: [{ cards: [9], k: 1 }, { cards: [2, 2, 2], k: 3 }, { cards: [1, 9, 1], k: 1 }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 4);
    return { cards: Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 9)), k: 2 + Math.floor(Math.random() * (n - 3)) };
  },
  expected({ cards, k }) {
    const go = (l, r, left) => (left === 0 ? 0 : Math.max(cards[l] + go(l + 1, r, left - 1), cards[r] + go(l, r - 1, left - 1)));
    return go(0, cards.length - 1, k);
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a, int k) {',
    '    int n = a.size(), best = -1;',
    '    for (int left = 0; left <= k; ++left) { int s = 0; for (int i = 0; i < left; ++i) s += a[i]; for (int i = 0; i < k - left; ++i) s += a[n - 1 - i]; best = max(best, s); }',
    '    return best;',
    '  };',
    '  vector<pair<vector<int>, int>> fixed = {{{1, 2, 3, 4, 5, 6, 1}, 3}, {{2, 2, 2}, 2}, {{9, 7, 7, 9, 7, 7, 9}, 7}, {{1}, 1}, {{1, 1000, 1}, 1}, {{4, 5}, 1}};',
    '  for (auto& f : fixed) if (bestPoints(f.first, f.second) != ref(f.first, f.second)) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<int> a(1 + rand() % 12);',
    '    for (int& x : a) x = rand() % 30;',
    '    int k = 1 + rand() % a.size();',
    '    if (bestPoints(a, k) != ref(a, k)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Whatever you take from the two ends, the cards that stay always form one unbroken row in the middle.',
    uses: [
      { title: 'Eating a bar from both ends', detail: 'What is left is always one piece. To get the best parts, leave the worst piece.' },
      { title: 'Trimming a recording', detail: 'You cut a fixed length off the beginning and the end together. Deciding what to cut is the same as deciding which middle part to keep.' }
    ]
  },
  story: {
    title: 'Look at what you leave',
    text: 'Taking cards left and right in all orders looks like a tree of decisions. But the order does not matter, only how many come from each side. With $k = 3$ there are just four cases: three from the left, two, one, or none. Each case differs from the next by a single swap: give back one card on the left, take one on the right.'
  },
  guessFirst: {
    question: 'The row has $10$ cards and you take $4$. How many different sets of cards can you end up with?',
    choices: ['$16$', '$5$', '$10$'],
    correctIndex: 1,
    explanation: 'Only the number from the left matters: $4, 3, 2, 1$ or $0$. That makes five sets. $16$ counts the orders of taking left and right.'
  },
  onlyOneNote: 'Trying every order of left and right means $2^k$ ways for only $k + 1$ different results. Going through those $k + 1$ results directly is the whole idea.',
  approaches: [
    {
      id: 'give-back',
      name: 'Give back left, take right',
      wasteful: null,
      idea: 'First take all $k$ cards from the left. Then give back the last of them and take one from the right end instead. Repeat until all cards come from the right, and keep the best sum.',
      hasCallStack: false,
      pseudo: [
        'sum = 0',
        'for i from 0 to k - 1:',
        '  sum = sum + cards[i]',
        'best = sum',
        'right = length of cards - 1',
        'for left from k - 1 down to 0:',
        '  sum = sum - cards[left] + cards[right]',
        '  right = right - 1',
        '  best = max(best, sum)',
        'return best'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int bestPoints(const vector<int>& cards, int k) {',
        '    int sum = 0;',
        '    for (int i = 0; i < k; i++) {',
        '        sum += cards[i];',
        '    }',
        '    int best = sum;',
        '    int right = (int)cards.size() - 1;',
        '    for (int left = k - 1; left >= 0; left--) {',
        '        sum = sum - cards[left] + cards[right];',
        '        right--;',
        '        best = max(best, sum);',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You take $3$ cards. Does it matter whether you take left, right, left or left, left, right?',
          answer: 'It does not. In both cases you hold two cards from the left and one from the right.',
          choices: [
            { text: 'The result is the same', why: 'Only the number from each side decides which cards you have.', right: true },
            { text: 'The first order is better', why: 'The same cards give the same sum.' },
            { text: 'It depends on the points', why: 'The cards are the same ones, whatever their points are.' }
          ],
          code: ['try every split: so many from the left, the rest from the right'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How do you get from one split to the next?',
          answer: 'Give back the last card from the left and take one more from the right.',
          choices: [
            { text: 'One card back on the left, one more on the right', why: 'The number of cards stays $k$.', right: true },
            { text: 'Put all cards back and start again', why: 'Nearly all cards stay the same, so that is wasted work.' },
            { text: 'Take two from the right', why: 'Then you would hold $k + 1$ cards.' }
          ],
          code: ['take k cards from the left', 'repeat k times:', '  give back one on the left, take one on the right'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The sum is $10$. You give back a $1$ and take a $3$. What is the new sum?',
          answer: '$10 - 1 + 3 = 12$.',
          choices: [
            { text: '$12$', why: 'Two small steps instead of adding all cards again.', right: true },
            { text: '$13$', why: 'The card you give back has to be taken off.' },
            { text: '$6$', why: 'The new card is added, not taken off.' }
          ],
          code: ['take k cards from the left', 'repeat k times:', '  sum = sum - the last left card + the next right card'],
          added: [2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What must you remember besides the present sum?',
          answer: 'The best sum so far, and which card is next on each side.',
          choices: [
            { text: 'The best sum and the two positions', why: 'The best split may be any of them.', right: true },
            { text: 'All sums in a list', why: 'Only the largest is asked for.' },
            { text: 'The cards in the middle', why: 'They are what is left, and nobody needs them.' }
          ],
          code: ['sum = 0', 'for i from 0 to k - 1:', '  sum = sum + cards[i]', 'best = sum', 'right = length of cards - 1', 'for left from k - 1 down to 0:', '  sum = sum - cards[left] + cards[right]'],
          added: [0, 1, 2, 3, 4, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'The new sum is smaller than the one before. Can you stop?',
          answer: 'Go on. A later card on the right may be large.',
          choices: [
            { text: 'Go on to the end', why: 'Small cards at the right end may hide a large one behind them.', right: true },
            { text: 'Stop, it only gets worse', why: 'That is not certain.' },
            { text: 'Go back one step', why: 'You have noted the best sum already.' }
          ],
          code: ['sum = 0', 'for i from 0 to k - 1:', '  sum = sum + cards[i]', 'best = sum', 'right = length of cards - 1', 'for left from k - 1 down to 0:', '  sum = sum - cards[left] + cards[right]', '  right = right - 1', '  best = max(best, sum)', 'return best'],
          added: [7, 8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: '$k$ equals the number of cards. What happens?',
          answer: 'All cards are taken from the start, and each swap gives back a card and takes the same amount again in total. The sum of all cards comes out.',
          choices: [
            { text: 'The answer is the sum of all cards', why: 'The first sum is already the largest possible.', right: true },
            { text: 'The program reads outside the list', why: 'Each swap uses one card from each side, and there are enough.' },
            { text: 'The answer is the largest card', why: 'You have to take $k$ cards, not one.' }
          ],
          code: ['sum = 0', 'for i from 0 to k - 1:', '  sum = sum + cards[i]', 'best = sum', 'right = length of cards - 1', 'for left from k - 1 down to 0:', '  sum = sum - cards[left] + cards[right]', '  right = right - 1', '  best = max(best, sum)', 'return best'],
          added: [0, 5]
        }
      ],
      generateSteps({ cards, k }) {
        const n = cards.length;
        const steps = [];
        let left = k;
        let right = 0;
        let sum = 0;
        let best = 0;
        const push = (o) => steps.push({ items: tiles(cards), found: cards.map((_, i) => i).filter((i) => i < left || i >= n - right), vars: { k, 'from the left': left, 'from the right': right, sum, best }, ...o });
        sum = cards.slice(0, k).reduce((a, b) => a + b, 0);
        best = sum;
        push({ say: `Take ${k} cards from the left: ${cards.slice(0, k).join(' + ')} = ${sum}.`, pseudoLine: [0, 1, 2, 3, 4], cppLine: [5, 6, 7, 9, 10] });
        let asks = 0;
        while (left > 0) {
          const out = cards[left - 1];
          const next = cards[n - 1 - right];
          if (asks < 3) {
            asks++;
            push({
              say: `Now give back the ${out} on the left and take the ${next} on the right.`, compare: k === n && left - 1 === n - 1 - right ? [left - 1] : [left - 1, n - 1 - right], pseudoLine: 5, cppLine: 11,
              ask: ask(`The sum is ${sum}. You give back ${out} and take ${next}. What is the new sum?`, [`${sum - out + next}`, `${sum} - ${out} + ${next}.`, true], [`${sum + next}`, `The ${out} is not yours any more.`], [`${sum - out}`, `The new card with ${next} is missing.`], [`${sum + out + next}`, 'A card that is given back is taken off.'], [`${sum - out + next + 1}`, 'One too many.'])
            });
          }
          sum += next - out;
          left--;
          right++;
          const better = sum > best;
          best = Math.max(best, sum);
          push({ say: `${left} from the left and ${right} from the right give ${sum}. ${better ? 'That is the best so far.' : `The best stays ${best}.`}`, active: [n - right], ...(better ? { pseudoLine: 8, cppLine: 14 } : { pseudoLine: [6, 7], cppLine: [12, 13] }) });
        }
        push({ say: `All ${k + 1} splits have been seen. The best sum is ${best}.`, pseudoLine: 9, cppLine: 16, result: best });
        return steps;
      }
    }
  ],
  slips: [
    'Always taking the larger of the two end cards. A small card may hide a very large one.',
    'Adding all $k$ cards again for every split. One card out and one card in is enough.',
    'Stopping when the sum gets smaller.'
  ],
  quiz: [
    {
      q: 'Cards [1, 1, 9, 1] and $k = 2$. What is the best sum?',
      choices: [
        { text: '$10$', why: 'Take the 1 on the right and then the 9.', right: true },
        { text: '$2$', why: 'That is both cards from the left, or one from each end.' },
        { text: '$18$', why: 'There is only one 9.' }
      ]
    },
    {
      q: 'Cards [3, 1, 100, 4, 1, 1] and $k = 3$. What is the best sum?',
      choices: [
        { text: '$104$', why: '3 + 1 + 100, all from the left.', right: true },
        { text: '$105$', why: 'From the right you would need four cards to reach the 100.' },
        { text: '$9$', why: 'That is not what any split gives. The four splits give 104, 5, 5 and 6.' }
      ]
    },
    {
      q: 'You take $k$ of $n$ cards. What is true about the cards that stay?',
      choices: [
        { text: 'They are $n - k$ neighbours', why: 'Cards leave only at the two ends.', right: true },
        { text: 'They can lie anywhere', why: 'A card in the middle cannot leave before those outside it.' },
        { text: 'They are the smallest cards', why: 'Often not, because of the places where they lie.' }
      ]
    }
  ],
  cost: {
    time: '$O(k)$',
    timeExplain: 'One pass over $k$ cards on the left and $k$ on the right.',
    space: '$O(1)$',
    spaceExplain: 'Two sums and two positions.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/maximum-points-you-can-obtain-from-cards-',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/maximum-points-you-can-obtain-from-cards'
  }
};
