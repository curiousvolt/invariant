// Nodes stand on an oval, so no road runs through a third node.
const spot = (i, n) => ({ x: Math.round(50 - 46 * Math.cos((2 * Math.PI * i) / n)), y: Math.round(50 - 46 * Math.sin((2 * Math.PI * i) / n)) });
const far = (d) => (d >= 1e9 ? '∞' : d);
const drawRoads = (n, edges, dist, { directed = false, first = 0, active = [], done = [], now = [], used = [] } = {}) => ({
  layout: 'free',
  directed,
  nodes: Array.from({ length: n }, (_, i) => ({ id: `v${i}`, val: i + first, tag: String(far(dist[i])), ...spot(i, n) })),
  edges: edges.map(([a, b, w], id) => ({ from: `v${a - first}`, to: `v${b - first}`, label: w, tone: now.includes(id) ? 'clay' : used.includes(id) ? 'sage' : '' })),
  active: active.map((i) => `v${i}`),
  done: done.map((i) => `v${i}`)
});
// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
export default {
  slug: 'cheapest-flight-within-k-stops',
  topic: 'graphs',
  title: 'Cheapest flight within K stops',
  summary: 'There are $n$ cities, and `flights` lists one-way flights as [from, to, price]. Fly from `src` to `dst` as cheaply as possible, with at most $k$ stops in between. Return the price, or $-1$ if it cannot be done.',
  defaultInput: { n: 4, flights: [[0, 1, 100], [1, 2, 100], [1, 3, 600], [2, 3, 200]], src: 0, dst: 3, k: 1 },
  extraInputs: [{ n: 3, flights: [[0, 1, 100], [1, 2, 100], [0, 2, 500]], src: 0, dst: 2, k: 1 }, { n: 3, flights: [[0, 1, 100], [1, 2, 100], [0, 2, 500]], src: 0, dst: 2, k: 0 }, { n: 3, flights: [[1, 0, 200]], src: 0, dst: 2, k: 2 }],
  makeInput() {
    const n = 5;
    const price = () => (1 + Math.floor(Math.random() * 9)) * 10;
    const flights = [];
    for (let v = 1; v < n; v++) flights.push([Math.floor(Math.random() * v), v, price()]);
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (flights.length < 7 && Math.random() < 0.5 && !flights.some((e) => e[0] === a && e[1] === b)) flights.push([a, b, price()]);
    return { n, flights, src: 0, dst: n - 1, k: Math.floor(Math.random() * 3) };
  },
  expected({ flights, src, dst, k }) {
    // try every way with at most k + 1 flights
    let best = Infinity;
    const fly = (city, left, paid) => {
      if (city === dst) best = Math.min(best, paid);
      if (left) for (const [a, b, p] of flights) if (a === city) fly(b, left - 1, paid + p);
    };
    fly(src, k + 1, 0);
    return best === Infinity ? -1 : best;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <functional>',
    'int main() {',
    '  if (cheapestPrice(4, {{0, 1, 100}, {1, 2, 100}, {2, 0, 100}, {1, 3, 600}, {2, 3, 200}}, 0, 3, 1) != 700) return 1;',
    '  if (cheapestPrice(3, {{0, 1, 100}, {1, 2, 100}, {0, 2, 500}}, 0, 2, 1) != 200 || cheapestPrice(3, {{0, 1, 100}, {1, 2, 100}, {0, 2, 500}}, 0, 2, 0) != 500) return 1;',
    '  if (cheapestPrice(2, {}, 0, 1, 1) != -1 || cheapestPrice(2, {{1, 0, 5}}, 0, 1, 1) != -1) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    int n = 2 + rand() % 5;',
    '    vector<vector<int>> flights;',
    '    for (int a = 0; a < n; ++a) for (int b = 0; b < n; ++b) if (a != b && rand() % 2) flights.push_back({a, b, 1 + rand() % 30});',
    '    for (int i = (int)flights.size() - 1; i > 0; --i) swap(flights[i], flights[rand() % (i + 1)]);',
    '    int src = rand() % n, dst = rand() % n, k = rand() % 4, best = 1000000;',
    '    function<void(int, int, int)> fly = [&](int city, int left, int paid) {',
    '      if (city == dst && paid < best) best = paid;',
    '      if (left > 0) for (auto& f : flights) if (f[0] == city) fly(f[1], left - 1, paid + f[2]);',
    '    };',
    '    fly(src, k + 1, 0);',
    '    if (cheapestPrice(n, flights, src, dst, k) != (best == 1000000 ? -1 : best)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Here the cheapest way to a city in between can be the wrong one, because it uses up too many stops. Dijkstra\'s algorithm alone falls into this trap.',
    uses: [
      { title: 'Booking a trip', detail: 'Hardly anybody wants to save $10$ by changing planes four times.' },
      { title: 'Limited steps', detail: 'Whenever a way may have only so many parts, count the parts in rounds.' }
    ]
  },
  story: {
    title: 'One flight per round',
    text: 'Before round $1$ you can only be at the start, for $0$. In each round everybody may take one more flight. After round $1$ you know the best prices with at most one flight, after round $2$ those with at most two, and so on. With $k$ stops you can take $k + 1$ flights, so do $k + 1$ rounds. There is one thing to watch: within a round, nobody may take two flights. So use the prices from before the round.'
  },
  guessFirst: {
    question: 'You may make at most $2$ stops. How many flights can your trip have at most?',
    choices: ['$2$', '$4$', '$3$'],
    correctIndex: 2,
    explanation: 'The stops lie between the flights. With $2$ stops there are $3$ flights.'
  },
  onlyOneNote: 'Breadth-first search level by level does the same: each level is one more flight. Dijkstra\'s algorithm works too, but only if the number of flights is stored together with each city. The rounds are the shortest to write.',
  approaches: [
    {
      id: 'rounds',
      name: 'One more flight in each round',
      wasteful: null,
      idea: '`price[c]` is the cheapest price to city $c$ with the flights allowed so far. In each round make a copy, and let every flight improve the copy, based on the old prices. After $k + 1$ rounds look at `dst`.',
      hasCallStack: false,
      pseudo: [
        'procedure cheapestPrice(n, flights, src, dst, k):',
        '  price = array of size n filled with 1000000000',
        '  price[src] = 0',
        '  for round from 1 to k + 1:',
        '    next = list(price)',
        '    for each f in flights:',
        '      a = f[0]',
        '      b = f[1]',
        '      if price[a] + f[2] < next[b]:',
        '        next[b] = price[a] + f[2]',
        '    price = next',
        '  if price[dst] == 1000000000:',
        '    return -1',
        '  return price[dst]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int cheapestPrice(int n, vector<vector<int>> flights, int src, int dst, int k) {',
        '    vector<int> price(n, 1000000000);',
        '    price[src] = 0;',
        '    for (int round = 1; round <= k + 1; ++round) {',
        '        vector<int> next = price;',
        '        for (auto& f : flights) {',
        '            int a = f[0];',
        '            int b = f[1];',
        '            if (price[a] + f[2] < next[b]) {',
        '                next[b] = price[a] + f[2];',
        '            }',
        '        }',
        '        price = next;',
        '    }',
        '    if (price[dst] == 1000000000) {',
        '        return -1;',
        '    }',
        '    return price[dst];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Why is it not enough to know the cheapest price to each city?',
          answer: 'The cheapest way may use too many flights, so that none is left for the rest of the trip.',
          choices: [
            { text: 'The cheapest way may use too many flights', why: 'So the number of flights has to be part of the plan.', right: true },
            { text: 'Prices may change', why: 'They are fixed in this task.' },
            { text: 'It is enough', why: 'With the default example it leads to $400$ over two stops, but only one is allowed.' }
          ],
          code: ['allow one more flight at a time, and keep the best prices'],
          added: [0]
        },
        {
          label: '2. What repeats (outer loop)',
          question: 'How many rounds do you need for at most $k$ stops?',
          answer: '$k + 1$: one for each flight.',
          choices: [
            { text: '$k + 1$', why: 'With $0$ stops there is still one flight.', right: true },
            { text: '$k$', why: 'Then direct flights would not be allowed for $k = 0$.' },
            { text: '$n$', why: 'That would allow trips with too many stops.' }
          ],
          code: ['repeat k + 1 times:', '  let everybody take one more flight'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'City $a$ costs $100$ so far, and a flight from $a$ to $b$ costs $50$. City $b$ costs $180$ so far. What now?',
          answer: '$b$ gets $150$.',
          choices: [
            { text: '$b$ gets $150$', why: '$100 + 50$ is less than $180$.', right: true },
            { text: '$b$ stays at $180$', why: 'The new way is cheaper.' },
            { text: '$b$ gets $50$', why: 'The way to $a$ has to be paid too.' }
          ],
          code: ['repeat k + 1 times:', '  for each flight from a to b:', '    if price[a] + cost is less than what b has: note it for b'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What would happen if you changed `price` directly, without a copy?',
          answer: 'A new price could be used again in the same round. That would be two flights in one round.',
          choices: [
            { text: 'Two flights could be taken in one round', why: 'Then trips with too many stops would count.', right: true },
            { text: 'Nothing, it only saves space', why: 'The result can become too small.' },
            { text: 'Prices could get larger', why: 'They only ever get smaller.' }
          ],
          code: ['price = array of size n filled with 1000000000', 'price[src] = 0', 'for round from 1 to k + 1:', '  next = list(price)', '  for each flight from a to b:', '    if price[a] + cost is less than next[b]: note it in next[b]', '  price = next'],
          added: [0, 1, 2, 3, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'On which side stands the old price, and on which the new one?',
          answer: 'Start from the old price of $a$, and compare with the new one of $b$.',
          choices: [
            { text: '`price[a] + f[2] < next[b]`', why: 'Another flight of this round may have improved $b$ already.', right: true },
            { text: '`next[a] + f[2] < next[b]`', why: 'Then `next[a]` may contain a flight of this round.' },
            { text: '`price[a] < price[b]`', why: 'The price of the flight is missing.' }
          ],
          code: ['price = array of size n filled with 1000000000', 'price[src] = 0', 'for round from 1 to k + 1:', '  next = list(price)', '  for each f in flights:', '    a = f[0]', '    b = f[1]', '    if price[a] + f[2] < next[b]:', '      next[b] = price[a] + f[2]', '  price = next', 'return price[dst]'],
          added: [4, 5, 6, 7, 8, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'After all rounds `price[dst]` still holds the huge number. What does this mean?',
          answer: '`dst` cannot be reached with so few flights: return $-1$.',
          choices: [
            { text: 'It cannot be reached with so few flights', why: 'Return $-1$.', right: true },
            { text: 'The trip is very expensive', why: 'A real trip never costs that much here.' },
            { text: 'One more round is needed', why: 'That would allow a stop too many.' }
          ],
          code: ['procedure cheapestPrice(n, flights, src, dst, k):', '  price = array of size n filled with 1000000000', '  price[src] = 0', '  for round from 1 to k + 1:', '    next = list(price)', '    for each f in flights:', '      a = f[0]', '      b = f[1]', '      if price[a] + f[2] < next[b]:', '        next[b] = price[a] + f[2]', '    price = next', '  if price[dst] == 1000000000:', '    return -1', '  return price[dst]'],
          added: [0, 11, 12]
        }
      ],
      generateSteps({ n, flights, src, dst, k }) {
        let price = Array(n).fill(1e9);
        price[src] = 0;
        const steps = [];
        let asks = 0;
        const push = (o, next = null, opt = {}, hot = []) => steps.push({ items: [], graph: drawRoads(n, flights, next || price, { directed: true, ...opt }), trays: [{ label: 'price', items: price.map((d, i) => ({ id: `p${i}`, val: far(d) })), active: hot }, { label: 'next', items: next ? next.map((d, i) => ({ id: `q${i}`, val: far(d) })) : [], active: [] }], ...o });
        push({ say: `From ${src} to ${dst} with at most ${k} stop${k === 1 ? '' : 's'}, so with ${k + 1} flight${k ? 's' : ''}. Only city ${src} has a price: 0.`, vars: { src, dst, k }, pseudoLine: [1, 2], cppLine: [4, 5] }, null, { active: [src] });
        for (let round = 1; round <= k + 1; round++) {
          const next = [...price];
          push({ say: `Round ${round}: copy the prices. New ones go into next.`, vars: { round, k }, pseudoLine: [3, 4], cppLine: [6, 7] }, next);
          flights.forEach(([a, b, p], id) => {
            if (price[a] >= 1e9) return;
            const better = price[a] + p < next[b];
            const value = better ? price[a] + p : next[b];
            if (asks < 3 && (round > 1 || asks < 1)) {
              asks++;
              push({
                say: `The flight from ${a} to ${b} costs ${p}.`,
                ask: { q: `price[${a}] is ${price[a]}, next[${b}] is ${far(next[b])}, and the flight costs ${p}. What stands in next[${b}] afterwards?`, choices: [
                  { text: `${value}`, why: better ? `${price[a]} + ${p} is less than ${next[b] >= 1e9 ? 'the huge number' : next[b]}.` : `${price[a]} + ${p} is not less than ${next[b]}.`, right: true },
                  ...others(value, [[better ? p : price[a] + p, better ? `The way to ${a} has to be paid too.` : 'That would not be cheaper.'], [next[b] < 1e9 && better ? next[b] : price[a] + p + 10, better ? 'The new way is cheaper, and nothing else is added.' : 'The smaller price stays.'], [value + 20, 'Compare only the two prices.'], [value + 30, 'Compare only the two prices.']])
                ] },
                vars: { round, a, b }, pseudoLine: [5, 6, 7], cppLine: [8, 9, 10]
              }, next, { active: [a, b], now: [id] }, [a]);
            }
            next[b] = value;
            push({ say: better ? `${a} to ${b}: ${price[a]} + ${p} = ${value}. Write it into next.` : `${a} to ${b}: ${price[a]} + ${p} is not cheaper than ${next[b]}.`, vars: { round, a, b }, pseudoLine: better ? [5, 6, 7, 8, 9] : [5, 6, 7, 8], cppLine: better ? [8, 9, 10, 11, 12] : [8, 9, 10, 11] }, next, { active: [b], now: [id] }, [a]);
          });
          price = next;
          push({ say: `After round ${round}: the best prices with at most ${round} flight${round === 1 ? '' : 's'}.`, vars: { round, k }, pseudoLine: 10, cppLine: 15 });
        }
        const lost = price[dst] >= 1e9;
        push({ say: lost ? `City ${dst} was not reached: -1.` : `City ${dst} costs ${price[dst]}.`, vars: { dst }, pseudoLine: lost ? [11, 12] : [11, 13], cppLine: lost ? [17, 18] : [17, 20], result: lost ? -1 : price[dst] }, null, { active: [dst] }, [dst]);
        return steps;
      }
    }
  ],
  slips: [
    'Doing only $k$ rounds. With $k$ stops there are $k + 1$ flights.',
    'Writing the new prices into the same list that is read in this round.',
    'Using plain Dijkstra. It throws away a dearer way with fewer stops, and that one may be needed.'
  ],
  quiz: [
    {
      q: 'The flights are $0 \\to 1$ ($10$), $1 \\to 2$ ($10$) and $0 \\to 2$ ($50$). What is the price from $0$ to $2$ with $k = 0$?',
      choices: [
        { text: '$50$', why: 'Without a stop only the direct flight is left.', right: true },
        { text: '$20$', why: 'That trip has one stop.' },
        { text: '$-1$', why: 'There is a direct flight.' }
      ]
    },
    {
      q: 'What do you get if you do $n - 1$ rounds?',
      choices: [
        { text: 'The cheapest prices with any number of stops', why: 'A cheapest way never visits a city twice, so it has at most $n - 1$ flights. This is the Bellman-Ford algorithm.', right: true },
        { text: 'Prices that are too high', why: 'More rounds can only make them lower.' },
        { text: 'The dearest prices', why: 'You still keep the smaller value each time.' }
      ]
    },
    {
      q: 'When may you stop before all rounds are done?',
      choices: [
        { text: 'If a round changed nothing', why: 'Then the next round would see the same prices.', right: true },
        { text: 'As soon as `dst` has a price', why: 'A cheaper trip with more stops may still come.' },
        { text: 'Never', why: 'A round without changes is a safe sign.' }
      ]
    }
  ],
  cost: {
    time: '$O(k \\cdot E)$',
    timeExplain: 'Each of the $k + 1$ rounds goes through all $E$ flights, and copies the $n$ prices.',
    space: '$O(n)$',
    spaceExplain: 'Two lists of prices.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/cheapest-flight-within-k-stops',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/cheapest-flights-within-k-stops'
  }
};
