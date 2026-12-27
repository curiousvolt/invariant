// Nodes stand on an oval, so no edge runs through a third node.
const spot = (i, n) => ({ x: Math.round(50 - 46 * Math.cos((2 * Math.PI * i) / n)), y: Math.round(50 - 46 * Math.sin((2 * Math.PI * i) / n)) });
const draw = (m, extra) => ({
  layout: 'free',
  directed: false,
  nodes: m.map((_, i) => ({ id: `v${i}`, val: i, ...spot(i, m.length) })),
  edges: m.flatMap((row, i) => row.map((x, j) => [x, i, j]).filter(([x, a, b]) => x && b > a).map(([, a, b]) => ({ from: `v${a}`, to: `v${b}` }))),
  ...extra
});

export default {
  slug: 'number-of-provinces',
  topic: 'graphs',
  title: 'Number of provinces',
  summary: 'The table `road` says which cities are joined directly: `road[a][b]` is $1$ if there is a road between $a$ and $b$. Cities that can reach each other, directly or through others, form a province. Count the provinces.',
  defaultInput: { road: [[1, 0, 1, 0, 0, 0], [0, 1, 0, 0, 1, 0], [1, 0, 1, 1, 0, 0], [0, 0, 1, 1, 0, 0], [0, 1, 0, 0, 1, 0], [0, 0, 0, 0, 0, 1]] },
  extraInputs: [{ road: [[1]] }, { road: [[1, 1], [1, 1]] }, { road: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 3);
    const road = Array.from({ length: n }, (_, a) => Array.from({ length: n }, (_, b) => (a === b ? 1 : 0)));
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (Math.random() < 0.22) road[a][b] = road[b][a] = 1;
    return { road };
  },
  expected({ road }) {
    // let everyone in a province agree on its smallest city
    const low = road.map((_, i) => i);
    for (let k = 0; k < road.length; k++) road.forEach((row, a) => row.forEach((x, b) => { if (x) low[a] = Math.min(low[a], low[b]); }));
    return new Set(low).size;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    '#include <algorithm>',
    'int main() {',
    '  auto ref = [](const vector<vector<int>>& g) {',
    '    int n = g.size();',
    '    vector<int> low(n);',
    '    for (int i = 0; i < n; ++i) low[i] = i;',
    '    for (int k = 0; k < n; ++k) for (int a = 0; a < n; ++a) for (int b = 0; b < n; ++b) if (g[a][b]) low[a] = min(low[a], low[b]);',
    '    return (int)set<int>(low.begin(), low.end()).size();',
    '  };',
    '  vector<vector<vector<int>>> fixed = {{{1}}, {{1, 1}, {1, 1}}, {{1, 0}, {0, 1}}, {{1, 0, 0, 1}, {0, 1, 1, 0}, {0, 1, 1, 0}, {1, 0, 0, 1}}, {{1, 0, 1}, {0, 1, 0}, {1, 0, 1}}};',
    '  for (auto& g : fixed) if (countProvinces(g) != ref(g)) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = 1 + rand() % 12;',
    '    vector<vector<int>> g(n, vector<int>(n, 0));',
    '    for (int a = 0; a < n; ++a) { g[a][a] = 1; for (int b = a + 1; b < n; ++b) g[a][b] = g[b][a] = rand() % (n + 1) == 0; }',
    '    if (countProvinces(g) != ref(g)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'How many pieces does a graph fall into? Count how often you have to start a new walk.',
    uses: [
      { title: 'Broken networks', detail: 'After a storm some lines are down. The number of pieces tells you how many repairs are needed at least.' },
      { title: 'Groups of similar things', detail: 'Join any two photos that look alike. Each piece of the graph is then one group.' }
    ]
  },
  story: {
    title: 'The number of fresh starts',
    text: 'A walk from one city reaches its whole province and nothing else. So go through the cities in order. If a city is already marked, some earlier walk has been there. If it is not, you have found a new province, and a new walk marks all of it. The number of walks is the number of provinces. The same loop counts islands in a grid.'
  },
  guessFirst: {
    question: 'There are $6$ cities and $4$ roads, and no roads form a ring. How many provinces are there?',
    choices: ['$1$', '$4$', '$2$'],
    correctIndex: 2,
    explanation: 'Without roads there are $6$ provinces. Each road that closes no ring joins two of them into one, so $4$ roads leave $6 - 4 = 2$.'
  },
  onlyOneNote: 'A disjoint set gives the same number: start with $n$ and take off one for each road that joins two different groups. With a finished table of roads the walk is shorter to write.',
  approaches: [
    {
      id: 'walks',
      name: 'Count the walks',
      wasteful: null,
      idea: 'Go through all cities. At each unmarked one, add one to the count and walk through its whole province, marking every city.',
      hasCallStack: true,
      pseudo: [
        'procedure visit(city, road, seen):',
        '  seen[city] = 1',
        '  for other from 0 to length of road - 1:',
        '    if road[city][other] == 1 and seen[other] == 0:',
        '      visit(other, road, seen)',
        'procedure countProvinces(road):',
        '  n = length of road',
        '  seen = array of size n filled with 0',
        '  count = 0',
        '  for city from 0 to n - 1:',
        '    if seen[city] == 0:',
        '      count = count + 1',
        '      visit(city, road, seen)',
        '  return count'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'void visit(int city, vector<vector<int>>& road, vector<int>& seen) {',
        '    seen[city] = 1;',
        '    int n = static_cast<int>(road.size());',
        '    for (int other = 0; other < n; ++other) {',
        '        if (road[city][other] == 1 && seen[other] == 0) {',
        '            visit(other, road, seen);',
        '        }',
        '    }',
        '}',
        '',
        'int countProvinces(vector<vector<int>> road) {',
        '    int n = static_cast<int>(road.size());',
        '    vector<int> seen(n, 0);',
        '    int count = 0;',
        '    for (int city = 0; city < n; ++city) {',
        '        if (seen[city] == 0) {',
        '            count++;',
        '            visit(city, road, seen);',
        '        }',
        '    }',
        '    return count;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You drop a letter into a village, and people pass copies to every friend. When everyone it can reach has one, how do you find another circle of friends?',
          answer: 'Look for someone without a copy, and drop a new letter there.',
          choices: [
            { text: 'Find someone without a copy and start again there', why: 'That person cannot belong to the first circle.', right: true },
            { text: 'Drop a letter at everyone\'s door', why: 'Then you no longer see who belongs together.' },
            { text: 'Ask the last person who got one', why: 'That person knows only people of the same circle.' }
          ],
          code: ['count how often a new walk has to be started'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which loop makes sure that no province is missed?',
          answer: 'A loop over all cities. Each belongs to some province.',
          choices: [
            { text: 'A loop over all cities', why: 'Every province contains at least one city, so it is found.', right: true },
            { text: 'A loop over the first row of the table', why: 'It shows only the roads of city $0$.' },
            { text: 'A loop that ends when a walk ends', why: 'Other provinces would remain.' }
          ],
          code: ['for city from 0 to n - 1:', '  if city is unmarked:', '    count = count + 1', '    walk through its province'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Here the graph is given as a table, not as lists of neighbours. How do you find the neighbours of city $2$?',
          answer: 'Go along row $2$. Every column with a $1$ is a neighbour.',
          choices: [
            { text: 'Go along row $2$ and take the columns with a $1$', why: '`road[2][other]` answers "is there a road?" for each other city.', right: true },
            { text: 'Take the number in row $2$, column $2$', why: 'That is only the city itself.' },
            { text: 'Look for a $2$ in the table', why: 'The table holds only $0$ and $1$.' }
          ],
          code: ['procedure visit(city):', '  mark city', '  for other from 0 to n - 1:', '    if road[city][other] == 1: visit(other)', 'for city from 0 to n - 1:', '  if city is unmarked:', '    count = count + 1', '    visit(city)'],
          added: [0, 1, 2, 3, 7]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Must the marks be cleared before the next walk?',
          answer: 'They must stay. They show which cities already belong to a counted province.',
          choices: [
            { text: 'They must stay', why: 'Otherwise the same province would be counted once for each city.', right: true },
            { text: 'They must be cleared', why: 'Then every city would start a walk.' },
            { text: 'It makes no difference', why: 'The count depends on them.' }
          ],
          code: ['procedure visit(city, road, seen):', '  seen[city] = 1', '  for other from 0 to length of road - 1:', '    if road[city][other] == 1: visit(other, road, seen)', 'n = length of road', 'seen = array of size n filled with 0', 'count = 0', 'for city from 0 to n - 1:', '  if seen[city] == 0:', '    count = count + 1', '    visit(city, road, seen)'],
          added: [0, 1, 2, 4, 5, 6, 8, 10]
        },
        {
          label: '5. The decision (condition)',
          question: 'In the table every city has a road to itself. What keeps `visit` from calling itself for the same city for ever?',
          answer: 'The city is marked before the loop, and only unmarked cities are visited.',
          choices: [
            { text: 'It is already marked when the loop reaches it', why: 'So `seen[other] == 0` is false.', right: true },
            { text: 'The loop leaves out the city itself', why: 'The loop runs over all cities. The mark does the job.' },
            { text: 'A road to itself is stored as $0$', why: 'In this table it is stored as $1$.' }
          ],
          code: ['procedure visit(city, road, seen):', '  seen[city] = 1', '  for other from 0 to length of road - 1:', '    if road[city][other] == 1 and seen[other] == 0:', '      visit(other, road, seen)', 'n = length of road', 'seen = array of size n filled with 0', 'count = 0', 'for city from 0 to n - 1:', '  if seen[city] == 0:', '    count = count + 1', '    visit(city, road, seen)'],
          added: [3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'A city has no road to any other. Does it count?',
          answer: 'It is a province of its own. The outer loop finds it unmarked and starts a walk that ends at once.',
          choices: [
            { text: 'It counts as a province of one city', why: 'It is unmarked when the outer loop comes to it.', right: true },
            { text: 'It does not count', why: 'Every city belongs to exactly one province.' },
            { text: 'It needs a special test', why: 'The loop handles it like any other city.' }
          ],
          code: ['procedure visit(city, road, seen):', '  seen[city] = 1', '  for other from 0 to length of road - 1:', '    if road[city][other] == 1 and seen[other] == 0:', '      visit(other, road, seen)', 'procedure countProvinces(road):', '  n = length of road', '  seen = array of size n filled with 0', '  count = 0', '  for city from 0 to n - 1:', '    if seen[city] == 0:', '      count = count + 1', '      visit(city, road, seen)', '  return count'],
          added: [5, 13]
        }
      ],
      generateSteps({ road }) {
        const n = road.length;
        const seen = Array(n).fill(0);
        const steps = [];
        const stack = [];
        let count = 0;
        let asks = 0;
        const push = (o, active = []) => steps.push({
          items: [],
          graph: draw(road, { active: active.map((i) => `v${i}`), done: seen.map((s, i) => (s && !active.includes(i) ? `v${i}` : '')).filter(Boolean) }),
          callStack: stack.map((v) => `visit(${v})`),
          ...o
        });
        push({ say: 'No city is marked, and the count is 0.', vars: { count }, pseudoLine: [6, 7, 8], cppLine: [14, 15, 16] });
        const visit = (city) => {
          seen[city] = 1;
          stack.push(city);
          const next = road[city].map((x, i) => (x && !seen[i] ? i : -1)).filter((i) => i >= 0);
          push({ say: `Mark city ${city}. ${next.length ? `Unmarked neighbours: ${next.join(', ')}.` : 'It has no unmarked neighbour.'}`, vars: { count, city }, pseudoLine: next.length ? [1, 2, 3, 4] : [1, 2, 3], cppLine: next.length ? [4, 6, 7, 8] : [4, 6, 7] }, [city]);
          for (const o of next) if (!seen[o]) visit(o);
          stack.pop();
        };
        for (let city = 0; city < n; city++) {
          const fresh = !seen[city];
          if (asks < 3 && city > 0) {
            asks++;
            push({
              say: `The outer loop comes to city ${city}. The count is ${count}.`,
              ask: { q: `City ${city} is ${fresh ? 'not marked' : 'already marked'}. What happens to the count, which is ${count}?`, choices: [
                { text: 'It goes up by 1', why: fresh ? 'This is a new province, since earlier walks marked all they could reach.' : 'An earlier walk has been here, so its province is counted.', right: fresh },
                { text: 'It stays the same', why: fresh ? 'An unmarked city belongs to a province not counted yet.' : 'This city belongs to a province that is already counted.', right: !fresh },
                { text: 'It goes up by the number of its roads', why: 'Provinces are counted, not roads.' }
              ] },
              vars: { count, city }, pseudoLine: [9, 10], cppLine: [17, 18]
            }, [city]);
          }
          if (fresh) {
            count++;
            push({ say: `City ${city} is unmarked: province number ${count}. Walk through it.`, vars: { count, city }, pseudoLine: [10, 11, 12], cppLine: [18, 19, 20] }, [city]);
            visit(city);
          } else push({ say: `City ${city} is marked. Go on.`, vars: { count, city }, pseudoLine: [9, 10], cppLine: [17, 18] }, [city]);
        }
        push({ say: `There ${count === 1 ? 'is 1 province' : `are ${count} provinces`}.`, vars: { count }, pseudoLine: 13, cppLine: 23, result: count });
        return steps;
      }
    }
  ],
  slips: [
    'Counting inside `visit`, which counts cities.',
    'Clearing the marks between two walks.',
    'Reading the table as if it were a list of neighbours. Row $2$ holds zeros and ones, not city numbers.'
  ],
  quiz: [
    {
      q: 'The table has only 1s on the line from the top left to the bottom right, and 0s everywhere else. There are $5$ cities. How many provinces?',
      choices: [
        { text: '$5$', why: 'Not one city has a road to another.', right: true },
        { text: '$1$', why: 'Those 1s only join each city to itself.' },
        { text: '$0$', why: 'Each city is a province of its own.' }
      ]
    },
    {
      q: 'Why does this walk take $n^2$ steps even if there are only a few roads?',
      choices: [
        { text: 'Each city reads its whole row of the table', why: 'n cities with n entries each. With lists of neighbours only real roads are read.', right: true },
        { text: 'Cities are visited several times', why: 'Each one is visited once.' },
        { text: 'The marks have to be cleared', why: 'They are never cleared.' }
      ]
    },
    {
      q: 'There are $4$ provinces. How many new roads are needed to make a single one?',
      choices: [
        { text: '$3$', why: 'Each road can join two provinces into one.', right: true },
        { text: '$4$', why: 'After three roads everything is joined.' },
        { text: '$6$', why: 'Not every pair needs its own road.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^2)$',
    timeExplain: 'Each of the $n$ cities is visited once and reads its row of $n$ entries.',
    space: '$O(n)$',
    spaceExplain: 'The marks, and up to $n$ open calls.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/number-of-provinces',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/number-of-provinces'
  }
};
