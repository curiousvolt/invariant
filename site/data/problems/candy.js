// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
export default {
  slug: 'candy',
  topic: 'greedy',
  title: 'Candy',
  summary: 'Children stand in a row, and each has a rating. Every child gets at least one candy. A child with a higher rating than a direct neighbour must get more candies than this neighbour. Find the smallest number of candies you need.',
  defaultInput: { ratings: [2, 4, 5, 3, 1, 1, 6] },
  extraInputs: [{ ratings: [5] }, { ratings: [1, 0, 5] }, { ratings: [3, 3, 3] }, { ratings: [4, 3, 2, 1] }],
  makeInput() {
    return { ratings: Array.from({ length: 6 }, () => Math.floor(Math.random() * 6)) };
  },
  expected({ ratings }) {
    // start with one candy each, and add one wherever a rule is broken
    const candies = ratings.map(() => 1);
    for (let changed = true; changed;) {
      changed = false;
      ratings.forEach((x, i) => {
        for (const j of [i - 1, i + 1]) if (x > ratings[j] && candies[i] <= candies[j]) { candies[i] = candies[j] + 1; changed = true; }
      });
    }
    return candies.reduce((a, b) => a + b, 0);
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  if (fewestCandies({1, 0, 5}) != 5 || fewestCandies({1, 2, 2}) != 4 || fewestCandies({1, 2, 1, 4, 5}) != 9 || fewestCandies({7}) != 1 || fewestCandies({4, 3, 2, 1}) != 10) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = 1 + rand() % 12, want = 0;',
    '    vector<int> a(n), c(n, 1);',
    '    for (int& x : a) x = rand() % 6;',
    '    for (bool changed = true; changed;) {',
    '      changed = false;',
    '      for (int i = 0; i < n; ++i) for (int j = i - 1; j <= i + 1; j += 2) {',
    '        if (j < 0 || j >= n || a[i] <= a[j] || c[i] > c[j]) continue;',
    '        c[i] = c[j] + 1;',
    '        changed = true;',
    '      }',
    '    }',
    '    for (int x : c) want += x;',
    '    if (fewestCandies(a) != want) return 1;',
    '  }',
    '  vector<int> down(20000);',
    '  for (int i = 0; i < 20000; ++i) down[i] = 20000 - i;',
    '  if (fewestCandies(down) != 200010000) return 1;',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Each child looks to both sides at once, and that is confusing. Look to one side at a time, and the task falls apart into two easy ones.',
    uses: [
      { title: 'Two passes', detail: 'Whenever a value depends on both sides, one walk from the left and one from the right often settle it.' },
      { title: 'Fair steps', detail: 'Pay levels, seat rows or ranks: a neighbour who is higher must also get more, but not more than needed.' }
    ]
  },
  story: {
    title: 'First only left, then only right',
    text: 'Forget the right neighbours for a moment. Walk from left to right: whoever has a higher rating than the left neighbour gets one candy more than that one, everybody else gets one. Now all rules to the left hold, with as few candies as possible. Then do the same from right to left for the right neighbours. In the end each child takes the larger one of the two numbers. That keeps both rules, and nobody can do with less.'
  },
  guessFirst: {
    question: 'The ratings are $1, 2, 2$. How many candies are needed?',
    choices: ['$5$', '$3$', '$4$'],
    correctIndex: 2,
    explanation: '$1, 2, 1$ is enough. The two children with the rating $2$ are equal, so no rule applies between them.'
  },
  onlyOneNote: 'There is a way without lists: count how long the ratings go up and then down, and add up the candies of each hill. It saves space, but it is easy to get wrong at the top of a hill. Learn the two walks first.',
  approaches: [
    {
      id: 'two-walks',
      name: 'One walk from the left, one from the right',
      wasteful: null,
      idea: 'Give everybody one candy. Walk from the left and raise each child who is rated higher than the left neighbour. Then walk from the right and raise each child who is rated higher than the right neighbour, but never take candies away.',
      hasCallStack: false,
      pseudo: [
        'procedure fewestCandies(ratings):',
        '  n = length of ratings',
        '  candies = array of size n filled with 1',
        '  for i from 1 to n - 1:',
        '    if ratings[i] > ratings[i - 1]:',
        '      candies[i] = candies[i - 1] + 1',
        '  for i from n - 2 down to 0:',
        '    if ratings[i] > ratings[i + 1]:',
        '      candies[i] = max(candies[i], candies[i + 1] + 1)',
        '  total = 0',
        '  for each c in candies:',
        '    total = total + c',
        '  return total'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int fewestCandies(vector<int> ratings) {',
        '    int n = static_cast<int>(ratings.size());',
        '    vector<int> candies(n, 1);',
        '    for (int i = 1; i < n; ++i) {',
        '        if (ratings[i] > ratings[i - 1]) {',
        '            candies[i] = candies[i - 1] + 1;',
        '        }',
        '    }',
        '    for (int i = n - 2; i >= 0; --i) {',
        '        if (ratings[i] > ratings[i + 1]) {',
        '            candies[i] = max(candies[i], candies[i + 1] + 1);',
        '        }',
        '    }',
        '    int total = 0;',
        '    for (int c : candies) {',
        '        total += c;',
        '    }',
        '    return total;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'A child has two neighbours. How do you make the task simpler?',
          answer: 'First obey only the rule for the left neighbour, then only the one for the right.',
          choices: [
            { text: 'Look at one side at a time', why: 'Each half is solved by one simple walk.', right: true },
            { text: 'Give everybody the rating as candies', why: 'That wastes many candies, and a rating can be $0$.' },
            { text: 'Look only at the left neighbours', why: 'Then the rules to the right can be broken.' }
          ],
          code: ['satisfy the left neighbours, then the right neighbours, then add up'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'In which direction do you walk for the left neighbours, and in which for the right ones?',
          answer: 'From left to right for the left ones, from right to left for the right ones.',
          choices: [
            { text: 'Left to right, then right to left', why: 'So the neighbour you compare with is always finished already.', right: true },
            { text: 'Both times left to right', why: 'Then the right neighbour could still change after you used it.' },
            { text: 'From the lowest rating to the highest', why: 'It works, but needs sorting.' }
          ],
          code: ['walk from left to right: compare with the left neighbour', 'walk from right to left: compare with the right neighbour', 'add up all candies'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'On the first walk a child has a higher rating than the left neighbour, who has $3$ candies. What does the child get?',
          answer: '$4$. One more is enough.',
          choices: [
            { text: '$4$', why: '$3 + 1$ is the smallest number that is larger than $3$.', right: true },
            { text: '$3$', why: 'It must be more than the neighbour has.' },
            { text: 'As many as its rating', why: 'Only the comparison counts, not the size of the rating.' }
          ],
          code: ['for i from 1 to n - 1:', '  if the left neighbour has a lower rating:', '    candies[i] = candies[i - 1] + 1', 'walk from right to left: compare with the right neighbour', 'add up all candies'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What stands in the list `candies` before the first walk?',
          answer: '$1$ for everybody.',
          choices: [
            { text: '$1$ for everybody', why: 'Each child gets at least one, and many never need more.', right: true },
            { text: '$0$ for everybody', why: 'Then a child without a lower neighbour would get nothing.' },
            { text: 'The ratings', why: 'They stay in their own list.' }
          ],
          code: ['candies = array of size n filled with 1', 'for i from 1 to n - 1:', '  if the left neighbour has a lower rating:', '    candies[i] = candies[i - 1] + 1', 'walk from right to left: compare with the right neighbour', 'add up all candies'],
          added: [0]
        },
        {
          label: '5. The decision (condition)',
          question: 'On the second walk a child already has $4$ candies, and the lower right neighbour has $1$. What happens?',
          answer: 'It keeps its $4$: take the larger one of $4$ and $1 + 1$.',
          choices: [
            { text: 'It keeps $4$', why: 'Taking candies away could break the rule on the left.', right: true },
            { text: 'It gets $2$', why: 'Then the left neighbour with $3$ would have more.' },
            { text: 'It gets $5$', why: '$4$ is more than $1$ already.' }
          ],
          code: ['candies = array of size n filled with 1', 'for i from 1 to n - 1:', '  if ratings[i] > ratings[i - 1]:', '    candies[i] = candies[i - 1] + 1', 'for i from n - 2 down to 0:', '  if ratings[i] > ratings[i + 1]:', '    candies[i] = max(candies[i], candies[i + 1] + 1)', 'add up all candies'],
          added: [2, 4, 5, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why does the second walk start at $n - 2$?',
          answer: 'The last child has no right neighbour.',
          choices: [
            { text: 'The last child has no right neighbour', why: 'Place $n$ does not exist.', right: true },
            { text: 'The last child is finished after the first walk only by chance', why: 'It is finished for sure, since only its left neighbour counts.' },
            { text: 'To save time', why: 'One step more would read outside the list.' }
          ],
          code: ['procedure fewestCandies(ratings):', '  n = length of ratings', '  candies = array of size n filled with 1', '  for i from 1 to n - 1:', '    if ratings[i] > ratings[i - 1]:', '      candies[i] = candies[i - 1] + 1', '  for i from n - 2 down to 0:', '    if ratings[i] > ratings[i + 1]:', '      candies[i] = max(candies[i], candies[i + 1] + 1)', '  total = 0', '  for each c in candies:', '    total = total + c', '  return total'],
          added: [1, 9, 10, 11, 12]
        }
      ],
      generateSteps({ ratings }) {
        const n = ratings.length;
        const candies = Array(n).fill(1);
        const steps = [];
        let asks = 0;
        const push = (o) => steps.push({ items: ratings.map((val, id) => ({ id, val })), trays: [{ label: 'candies', items: candies.map((v, i) => ({ id: `c${i}`, val: v })), active: o.active || [] }], ...o });
        push({ say: 'Above are the ratings, below the candies. Everybody starts with one.', vars: { n }, pseudoLine: [1, 2], cppLine: [5, 6] });
        for (let i = 1; i < n; i++) {
          const up = ratings[i] > ratings[i - 1];
          if (up) candies[i] = candies[i - 1] + 1;
          push({ say: up ? `${ratings[i]} is higher than ${ratings[i - 1]} on the left: ${candies[i - 1]} + 1 = ${candies[i]}.` : `${ratings[i]} is not higher than ${ratings[i - 1]} on the left. One candy stays.`, vars: { n, i }, pseudoLine: up ? [3, 4, 5] : [3, 4], cppLine: up ? [7, 8, 9] : [7, 8], active: [i], special: [i - 1] });
        }
        if (n > 1) push({ say: 'All rules to the left hold now. Walk back and look at the right neighbours.', vars: { n }, pseudoLine: 6, cppLine: 12 });
        for (let i = n - 2; i >= 0; i--) {
          const up = ratings[i] > ratings[i + 1];
          const value = up ? Math.max(candies[i], candies[i + 1] + 1) : candies[i];
          if (up && asks < 3) {
            asks++;
            const kept = value === candies[i];
            push({
              say: `The rating ${ratings[i]} has ${ratings[i + 1]} on its right.`,
              ask: { q: `The child with the rating ${ratings[i]} has ${candies[i]}, its lower right neighbour has ${candies[i + 1]}. How many does the child have after this step?`, choices: [
                { text: `${value}`, why: kept ? `${candies[i]} is more than ${candies[i + 1]} already.` : `It needs more than ${candies[i + 1]}, and one more is enough.`, right: true },
                ...others(value, [[candies[i + 1] + 1, 'Never take candies away. The rule on the left would break.'], [candies[i], `That is not more than ${candies[i + 1]}.`], [candies[i] + candies[i + 1] + 1, 'The numbers are not added.'], [value + 1, 'That is one more than needed.'], [value + 2, 'That is more than needed.']])
              ] },
              vars: { n, i }, pseudoLine: [6, 7], cppLine: [12, 13], active: [i], special: [i + 1]
            });
          }
          const before = candies[i];
          candies[i] = value;
          push({ say: !up ? `${ratings[i]} is not higher than ${ratings[i + 1]} on the right. Nothing changes.` : `${ratings[i]} is higher than ${ratings[i + 1]}: the larger one of ${before} and ${candies[i + 1] + 1} is ${value}.`, vars: { n, i }, pseudoLine: up ? [6, 7, 8] : [6, 7], cppLine: up ? [12, 13, 14] : [12, 13], active: [i], special: [i + 1] });
        }
        const total = candies.reduce((a, b) => a + b, 0);
        push({ say: n > 1 ? `Add them up: ${candies.join(' + ')} = ${total}.` : `One child, ${total} candy.`, vars: { n, total }, pseudoLine: [9, 10, 11, 12], cppLine: [17, 18, 19, 21], result: total });
        return steps;
      }
    }
  ],
  slips: [
    'Setting `candies[i]` to `candies[i + 1] + 1` on the second walk without the maximum.',
    'Treating equal ratings like higher ones. Between equal neighbours there is no rule.',
    'Doing both comparisons in one walk. The right neighbour is not finished then.'
  ],
  quiz: [
    {
      q: 'The ratings are $1, 3, 2, 1$. How many candies are needed?',
      choices: [
        { text: '$7$', why: '$1, 3, 2, 1$.', right: true },
        { text: '$6$', why: 'With $1, 2, 2, 1$ the second child does not have more than the third.' },
        { text: '$4$', why: 'One each breaks several rules.' }
      ]
    },
    {
      q: 'Why is the larger one of both numbers always enough?',
      choices: [
        { text: 'Both walks give the smallest number their own rule allows', why: 'Less than the larger one would break one of the rules, and the larger one keeps both.', right: true },
        { text: 'Because the ratings are sorted', why: 'They are in any order.' },
        { text: 'It is only a good guess', why: 'It is exact.' }
      ]
    },
    {
      q: 'Now the children stand in a circle. What is new?',
      choices: [
        { text: 'The first and the last child are neighbours too', why: 'You can begin the walks at a child with the lowest rating, since it needs just one candy.', right: true },
        { text: 'Nothing changes', why: 'There is one more pair of neighbours.' },
        { text: 'Everybody needs at least two', why: 'A child with the lowest rating still gets along with one.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Two walks over the row, and one to add up.',
    space: '$O(n)$',
    spaceExplain: 'The list of candies.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/candy',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/greedy/candy-distribution-problem'
  }
};
