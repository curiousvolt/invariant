export default {
  slug: 'capacity-to-ship-packages-within-d-days',
  topic: 'binary-search',
  title: 'Capacity to Ship Packages Within D Days',
  summary: 'Packages must be loaded in the given order, and one ship leaves each day. Find the smallest capacity with which everything is shipped within `days` days.',
  defaultInput: { weights: [3, 2, 2, 4, 1, 4], days: 3 },
  extraInputs: [{ weights: [5], days: 1 }, { weights: [1, 2, 3], days: 3 }, { weights: [4, 4, 4, 4], days: 2 }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 3);
    return { weights: Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 9)), days: 1 + Math.floor(Math.random() * 4) };
  },
  expected({ weights, days }) {
    for (let cap = 1; cap <= 10000; cap++) {
      let need = 0;
      let i = 0;
      while (i < weights.length && weights[i] <= cap) {
        let room = cap;
        while (i < weights.length && weights[i] <= room) room -= weights[i++];
        need++;
      }
      if (i === weights.length && need <= days) return cap;
    }
    return -1;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a, int d) {',
    '    for (int c = 1;; ++c) {',
    '      size_t i = 0; int need = 0;',
    '      while (i < a.size() && a[i] <= c) { int room = c; while (i < a.size() && a[i] <= room) room -= a[i++]; ++need; }',
    '      if (i == a.size() && need <= d) return c;',
    '    }',
    '  };',
    '  vector<pair<vector<int>, int>> fixed = {{{1, 2, 3, 4, 5, 6, 7, 8, 9, 10}, 5}, {{3, 2, 2, 4, 1, 4}, 3}, {{1, 2, 3, 1, 1}, 4}, {{7}, 1}, {{7}, 5}, {{5, 5, 5}, 1}, {{1, 9, 1}, 3}};',
    '  for (auto& f : fixed) if (smallestCapacity(f.first, f.second) != ref(f.first, f.second)) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a(1 + rand() % 20);',
    '    for (int& x : a) x = 1 + rand() % 30;',
    '    int d = 1 + rand() % 22;',
    '    if (smallestCapacity(a, d) != ref(a, d)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You are asked for the smallest ship. Do not design it. Guess one, load it, and see whether it is big enough.',
    uses: [
      { title: 'Splitting a book', detail: 'Read a book in $10$ evenings, chapters in order and never split. What is the fewest pages you must allow for one evening?' },
      { title: 'Queues of jobs', detail: 'Jobs run in order on daily slots. How long must a slot be so that all jobs are done this week?' }
    ]
  },
  story: {
    title: 'Why loading as much as fits is safe',
    text: 'For a given capacity, each day takes packages until the next one does not fit. Could it help to leave earlier, half empty? It could not: leaving a package behind only gives later days more to carry. So the simple rule gives the fewest days, and one pass over the packages is a complete check.'
  },
  guessFirst: {
    question: 'The packages weigh $3, 2, 2, 4, 1, 4$. The total is $16$ and you have $3$ days. Someone says that a capacity of $6$ must do, since $3 \\times 6 = 18$. How many days does it really take?',
    choices: ['$3$ days', '$4$ days', '$2$ days'],
    correctIndex: 0,
    explanation: 'Day $1$ takes $3 + 2$, day $2$ takes $2 + 4$ and day $3$ takes $1 + 4$. Here the guess is right, but the sum alone does not prove it. The packages $4, 4, 4, 4$ also weigh $16$, and with capacity $6$ they need $4$ days, because no two of them fit together.'
  },
  onlyOneNote: 'You could try the capacities one by one, as the first approach in "Koko eating bananas" does with speeds. Here the new parts are the check and the two ends of the search.',
  approaches: [
    {
      id: 'search-the-answer',
      name: 'Binary search on the capacity',
      wasteful: null,
      idea: 'If a capacity is enough, every larger one is too. Search for the first that is enough, between the heaviest package and the total weight. To check one, load the ships day by day.',
      hasCallStack: false,
      pseudo: [
        'procedure daysFor(weights, capacity):',
        '  used = 1',
        '  load = 0',
        '  for each w in weights:',
        '    if load + w > capacity:',
        '      used = used + 1',
        '      load = 0',
        '    load = load + w',
        '  return used',
        'procedure smallestCapacity(weights, days):',
        '  low = 0',
        '  high = 0',
        '  for each w in weights:',
        '    low = max(low, w)',
        '    high = high + w',
        '  while low < high:',
        '    mid = low + (high - low) / 2',
        '    if daysFor(weights, mid) <= days:',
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
        'int daysFor(const vector<int>& weights, int capacity) {',
        '    int used = 1;',
        '    int load = 0;',
        '    for (int w : weights) {',
        '        if (load + w > capacity) {',
        '            used++;',
        '            load = 0;',
        '        }',
        '        load += w;',
        '    }',
        '    return used;',
        '}',
        '',
        'int smallestCapacity(const vector<int>& weights, int days) {',
        '    int low = 0;',
        '    int high = 0;',
        '    for (int w : weights) {',
        '        low = max(low, w);',
        '        high += w;',
        '    }',
        '    while (low < high) {',
        '        int mid = low + (high - low) / 2;',
        '        if (daysFor(weights, mid) <= days) {',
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
          question: 'Which question about the ship is easy to answer?',
          answer: '"With this capacity, how many days does it take?" You only have to load the ships.',
          choices: [
            { text: 'With this capacity, how many days?', why: 'You follow the order and load. There is nothing to decide.', right: true },
            { text: 'With these days, which capacity?', why: 'That is the task itself. Nothing tells you where to begin.' },
            { text: 'Which packages belong together?', why: 'There are very many ways to group them.' }
          ],
          code: ['guess a capacity, count the days it needs, and halve the range of guesses'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'There are two loops at work. What are they?',
          answer: 'The search over capacities, and inside each check a walk over the packages.',
          choices: [
            { text: 'Halving the capacities, and loading all packages for each guess', why: 'Few guesses, each with one full pass.', right: true },
            { text: 'Going through the days, and for each day all packages', why: 'A package is loaded once, not looked at every day.' },
            { text: 'Sorting the packages, then loading them', why: 'The order is given and may not change.' }
          ],
          code: ['while more than one capacity is left:', '  guess the middle capacity', '  for each package: load it, on a new day if it does not fit', '  keep the half with the first capacity that is enough'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The capacity is $6$, the ship already carries $5$, and the next package weighs $2$. What happens?',
          answer: 'It does not fit. A new day begins, and the package is the first one on the new ship.',
          choices: [
            { text: 'A new day begins with this package', why: '$5 + 2$ is more than $6$.', right: true },
            { text: 'The package is skipped and a lighter one is taken', why: 'The order must be kept.' },
            { text: 'One unit goes today and one tomorrow', why: 'A package cannot be cut.' }
          ],
          code: ['procedure daysFor(weights, capacity):', '  for each w in weights:', '    if load + w > capacity:', '      used = used + 1', '      load = 0', '    load = load + w'],
          added: [1, 2, 3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does the check need to know while it loads?',
          answer: 'How much is on today\'s ship, and which day it is. The day starts at $1$.',
          choices: [
            { text: 'Today\'s load and the number of days used', why: 'Ships that have left do not matter any more.', right: true },
            { text: 'The load of every ship so far', why: 'Only their number counts.' },
            { text: 'The weight that is still to come', why: 'Whether the next one fits depends on today\'s load only.' }
          ],
          code: ['procedure daysFor(weights, capacity):', '  used = 1', '  load = 0', '  for each w in weights:', '    if load + w > capacity:', '      used = used + 1', '      load = 0', '    load = load + w', '  return used'],
          added: [1, 2, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'What are the smallest and the largest capacity worth trying?',
          answer: 'The heaviest package, since it must fit, and the total weight, since then one day is enough.',
          choices: [
            { text: 'The heaviest package, and the total weight', why: 'Below the first nothing works, and above the second nothing improves.', right: true },
            { text: '$1$, and the heaviest package', why: 'The heaviest package alone may not be enough capacity for the days given.' },
            { text: 'The lightest package, and the total weight', why: 'With less than the heaviest package, that package never leaves.' }
          ],
          code: ['procedure smallestCapacity(weights, days):', '  low = 0', '  high = 0', '  for each w in weights:', '    low = max(low, w)', '    high = high + w', '  while low < high:', '    mid = low + (high - low) / 2', '    if daysFor(weights, mid) <= days:', '      high = mid', '    else:', '      low = mid + 1', '  return low'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What would the check do with a capacity below the heaviest package?',
          answer: 'It would put that package on a ship of its own although it does not fit, and give a wrong count. Starting `low` at the heaviest package rules this out.',
          choices: [
            { text: 'It would load the package anyway and count wrongly', why: 'After starting a new day, the code adds the weight without checking again.', right: true },
            { text: 'It would skip the package', why: 'The line `load = load + w` always runs.' },
            { text: 'It would run for ever', why: 'The walk over the packages always ends.' }
          ],
          code: ['procedure daysFor(weights, capacity):', '  used = 1', '  load = 0', '  for each w in weights:', '    if load + w > capacity:', '      used = used + 1', '      load = 0', '    load = load + w', '  return used', 'procedure smallestCapacity(weights, days):', '  low = 0', '  high = 0', '  for each w in weights:', '    low = max(low, w)', '    high = high + w', '  while low < high:', '    mid = low + (high - low) / 2', '    if daysFor(weights, mid) <= days:', '      high = mid', '    else:', '      low = mid + 1', '  return low'],
          added: [13]
        }
      ],
      generateSteps({ weights, days }) {
        const items = weights.map((val, id) => ({ id, val }));
        const steps = [];
        let ships = [];
        let low = Math.max(...weights);
        let high = weights.reduce((a, b) => a + b, 0);
        let asks = 0;
        const push = (o) => steps.push({
          items: items.map((it) => ({ ...it })),
          trays: [{ label: 'ships (one per day)', items: ships.map((s, d) => ({ id: `d${d}`, val: s.join('+') })), active: ships.length ? [ships.length - 1] : [] }],
          ...o
        });
        push({ say: `The heaviest package is ${low} and all together weigh ${high}. The answer is between these two.`, vars: { days, low, high }, pseudoLine: [10, 11, 12, 13, 14], cppLine: [18, 19, 20, 21, 22] });
        let first = true;
        while (low < high) {
          const mid = low + Math.floor((high - low) / 2);
          ships = [[]];
          let load = 0;
          push({ say: `Guess a capacity of ${mid}. Load the first ship.`, vars: { days, low, high, mid }, pseudoLine: [16, 1, 2], cppLine: [25, 5, 6] });
          weights.forEach((w, i) => {
            const over = load + w > mid;
            if (over && first && asks < 1) {
              asks++;
              push({
                say: `The ship carries ${load}. The next package weighs ${w}.`,
                ask: {
                  q: `The capacity is ${mid}, the ship carries ${load}, and the next package weighs ${w}. What happens?`,
                  choices: [
                    { text: 'It goes on a new ship, the next day', why: `${load} + ${w} is ${load + w}, more than ${mid}.`, right: true },
                    { text: 'It goes on this ship', why: `${load + w} is more than ${mid}.` },
                    { text: 'It is left out', why: 'Every package has to be shipped, in order.' }
                  ]
                },
                vars: { mid, load, used: ships.length }, pseudoLine: 4, cppLine: 8, active: [i], pointers: { w: i }
              });
            }
            if (over) {
              ships.push([]);
              load = 0;
            }
            load += w;
            ships[ships.length - 1].push(w);
            if (first || i === weights.length - 1) {
              push({ say: first ? (over ? `${w} does not fit any more. Day ${ships.length} begins with it.` : `Load ${w}. The ship carries ${load}.`) : `Loading everything this way takes ${ships.length} day${ships.length === 1 ? '' : 's'}.`, vars: { mid, load, used: ships.length }, pseudoLine: over ? [4, 5, 6, 7] : [4, 7], cppLine: over ? [8, 9, 10, 12] : [8, 12], active: first ? [i] : weights.map((_, k) => k), ...(first ? { pointers: { w: i } } : {}) });
            }
          });
          first = false;
          const used = ships.length;
          const ok = used <= days;
          if (asks < 4 && mid > low) {
            asks++;
            push({
              say: `Capacity ${mid} needs ${used} day${used === 1 ? '' : 's'}.`,
              ask: {
                q: `Capacity ${mid} needs ${used} day${used === 1 ? '' : 's'}, and you have ${days}. Where is the answer?`,
                choices: [
                  { text: `From ${low} to ${mid}`, why: ok ? 'It is enough, but a smaller one may be enough too.' : `${mid} is not enough, so nothing smaller is.`, right: ok },
                  { text: `From ${mid + 1} to ${high}`, why: ok ? `${mid} is already enough, so larger ones are not the smallest.` : `${mid} is too small, and everything below it too.`, right: !ok },
                  { text: `It is ${mid}`, why: ok ? 'You have not ruled out the smaller ones.' : 'It has just failed.' }
                ]
              },
              vars: { days, low, high, mid, used }, pseudoLine: 17, cppLine: 26
            });
          }
          if (ok) high = mid;
          else low = mid + 1;
          push({ say: ok ? `${used} day${used === 1 ? '' : 's'} fit${used === 1 ? 's' : ''} into ${days}. Try smaller: high becomes ${high}.` : `${used} days are too many. Try larger: low becomes ${low}.`, vars: { days, low, high, mid }, pseudoLine: ok ? [17, 18] : [19, 20], cppLine: ok ? [26, 27] : [28, 29] });
        }
        if (first) {
          push({
            say: 'The two ends are already the same.',
            ask: {
              q: 'There is a single package. How large must the ship be?',
              choices: [
                { text: 'Exactly as large as the package', why: 'It has to fit, and nothing else is there.', right: true },
                { text: 'The package divided by the days', why: 'A package cannot be cut.' },
                { text: 'Twice the package', why: 'That works, but it is not the smallest.' }
              ]
            },
            vars: { days, low, high }, pseudoLine: 15, cppLine: 24
          });
        }
        push({ say: `One capacity is left: ${low}.`, vars: { days, low, high }, pseudoLine: 21, cppLine: 32, result: low });
        return steps;
      }
    }
  ],
  slips: [
    'Starting `low` below the heaviest package.',
    'Beginning the count of days at $0$, so the last ship is forgotten.',
    'Sorting the packages first. The order is part of the task.'
  ],
  quiz: [
    {
      q: 'The weights are [2, 7, 1] and you have $3$ days. What is the smallest capacity?',
      choices: [
        { text: '$7$', why: 'Each package can have its own day, and the heaviest must fit.', right: true },
        { text: '$4$', why: 'The package of 7 would never fit.' },
        { text: '$10$', why: 'That is enough for a single day, so it is more than needed.' }
      ]
    },
    {
      q: 'The weights are [4, 4, 4, 4] and you have $2$ days. What is the smallest capacity?',
      choices: [
        { text: '$8$', why: 'Two packages a day.', right: true },
        { text: '$4$', why: 'That takes four days.' },
        { text: '$7$', why: 'Only one package of 4 fits into 7, so it takes four days.' }
      ]
    },
    {
      q: 'You have more days than packages. What is the answer?',
      choices: [
        { text: 'The weight of the heaviest package', why: 'Every package may travel alone.', right: true },
        { text: 'The weight of the lightest package', why: 'The others would not fit.' },
        { text: 'The total weight', why: 'That is the answer for a single day.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log s)$',
    timeExplain: 'Each check walks over the $n$ packages. The range of capacities is at most the total weight $s$, so about $\\log_2 s$ checks are needed.',
    space: '$O(1)$',
    spaceExplain: 'A load, a count and the ends of the search.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/capacity-to-ship-packages-within-d-days',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/capacity-to-ship-packages-within-d-days'
  }
};
