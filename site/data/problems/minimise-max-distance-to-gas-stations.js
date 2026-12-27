// A question on a step: [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

const cells = (rows, active = [], done = []) => ({ rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active, done });
const two = (x) => Math.round(x * 100) / 100;

const plan = [
  'procedure smallestGap(places, k):',
  '  parts = array of size (length of places - 1) filled with 1',
  '  repeat k times:',
  '    worst = 0',
  '    for i from 1 to length of parts - 1:',
  '      if gap(i) / parts[i] > gap(worst) / parts[worst]:',
  '        worst = i',
  '    parts[worst] = parts[worst] + 1',
  '  return largest gap(i) / parts[i]'
];

const searchPlan = [
  'procedure stationsNeeded(places, d):',
  '  count = 0',
  '  for each gap g between neighbours:',
  '    count = count + (g / d rounded up) - 1',
  '  return count',
  'procedure smallestGap(places, k):',
  '  low = 0',
  '  high = largest gap',
  '  repeat 60 times:',
  '    mid = (low + high) * 0.5',
  '    if stationsNeeded(places, mid) <= k:',
  '      high = mid',
  '    else:',
  '      low = mid',
  '  return high'
];

export default {
  slug: 'minimise-max-distance-to-gas-stations',
  topic: 'binary-search',
  title: 'Minimize Max Distance to Gas Station',
  summary: 'Gas stations stand along a road at given places. You may build $k$ more, anywhere, also between whole numbers. How small can the largest distance between two neighbouring stations become? (Rounded to two decimals here.)',
  defaultInput: { places: [1, 13, 17, 23], k: 5 },
  extraInputs: [{ places: [0, 10], k: 1 }, { places: [3, 6, 12, 19], k: 0 }, { places: [1, 2, 3], k: 2 }],
  makeInput() {
    let p = Math.floor(Math.random() * 3);
    const places = [p];
    for (let i = 0; i < 3; i++) places.push((p += 2 + Math.floor(Math.random() * 12)));
    return { places, k: 1 + Math.floor(Math.random() * 5) };
  },
  expected({ places, k }) {
    const gaps = places.slice(1).map((p, i) => p - places[i]);
    const share = (i, left) => (i === gaps.length - 1 ? gaps[i] / (left + 1) : Math.min(...Array.from({ length: left + 1 }, (_, x) => Math.max(gaps[i] / (x + 1), share(i + 1, left - x)))));
    return Math.round(share(0, k) * 100) / 100;
  },
  cppTest: [
    '#include <cmath>',
    '#include <cstdlib>',
    '#include <functional>',
    'int main() {',
    '  for (int t = 0; t < 300; ++t) {',
    '    int n = 2 + rand() % 4, k = rand() % 7, p = rand() % 5;',
    '    vector<int> a = {p};',
    '    for (int i = 1; i < n; ++i) a.push_back(p += 1 + rand() % 30);',
    '    function<double(int, int)> share = [&](int i, int left) {',
    '      double g = a[i + 1] - a[i];',
    '      if (i == n - 2) return g / (left + 1);',
    '      double b = 1e9;',
    '      for (int x = 0; x <= left; ++x) b = min(b, max(g / (x + 1), share(i + 1, left - x)));',
    '      return b;',
    '    };',
    '    if (fabs(smallestGap(a, k) - share(0, k)) > 1e-6) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You may build five new stations. Where do they help most, so that nobody has to drive too far without one?',
    uses: [
      { title: 'Spreading help', detail: 'First-aid boxes along a path, lamps along a street, relays along a cable: the longest stretch counts.' },
      { title: 'Searching among decimals', detail: 'Halving also works when the answer is not a whole number. You stop when it is exact enough.' }
    ]
  },
  story: {
    title: 'Only the longest stretch counts',
    text: 'A new station in a short stretch changes nothing for the worst one. So each station belongs into the stretch whose parts are the longest right now. If a stretch gets several stations, they are spread evenly: a stretch of $12$ with two new stations has three parts of $4$. That gives a simple rule: build, look for the worst part again, build again.'
  },
  guessFirst: {
    question: 'The stretches are $10$ and $6$, and you may build one station. What is the largest distance afterwards?',
    choices: ['$5$', '$6$', '$8$'],
    correctIndex: 1,
    explanation: 'The station splits the $10$ into $5$ and $5$. Now the $6$ is the longest.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'worst-first',
      name: 'Always help the worst stretch',
      wasteful: null,
      idea: 'For each new station, find the stretch with the longest parts and give it one more. Its stations are spread evenly.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <vector>',
        'using namespace std;',
        '',
        'double smallestGap(const vector<int>& places, int k) {',
        '    int m = (int)places.size() - 1;',
        '    vector<int> parts(m, 1);',
        '    for (int round = 0; round < k; round++) {',
        '        int worst = 0;',
        '        for (int i = 1; i < m; i++) {',
        '            double here = (double)(places[i + 1] - places[i]) / parts[i];',
        '            double most = (double)(places[worst + 1] - places[worst]) / parts[worst];',
        '            if (here > most) {',
        '                worst = i;',
        '            }',
        '        }',
        '        parts[worst]++;',
        '    }',
        '    double answer = 0;',
        '    for (int i = 0; i < m; i++) {',
        '        answer = max(answer, (double)(places[i + 1] - places[i]) / parts[i]);',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Where does the next station help?',
          answer: 'In the stretch with the longest distance between neighbours.',
          choices: [
            { text: 'In the worst stretch', why: 'Anywhere else the largest distance stays the same.', right: true },
            { text: 'In the middle of the road', why: 'The stretch there may be short.' },
            { text: 'At the end of the road', why: 'Beyond the last station nothing is measured.' }
          ],
          code: ['put each new station into the stretch with the longest parts'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Find the worst stretch and give it one station, $k$ times.',
          choices: [
            { text: 'Find the worst, help it, look again', why: 'After each station another stretch may be the worst.', right: true },
            { text: 'Give each stretch one station in turn', why: 'Short stretches would get stations they do not need.' },
            { text: 'Give all $k$ stations to the longest stretch', why: 'After a few of them another stretch is the worst.' }
          ],
          code: ['repeat k times:', '  find the stretch with the longest parts', '  give it one more station'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A stretch of length $g$ is split into $p$ parts. How long is each?',
          answer: '$g / p$, because the stations are spread evenly.',
          choices: [
            { text: '$g / p$', why: 'With equal parts the longest one is as short as possible.', right: true },
            { text: '$g - p$', why: 'Stations take no room. They divide the length.' },
            { text: '$g / 2$, always', why: 'That is right only for two parts.' }
          ],
          code: ['repeat k times:', '  worst = the stretch with the largest length / parts', '  parts of worst goes up by 1'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store for each stretch?',
          answer: 'Into how many parts it is split.',
          choices: [
            { text: '`parts[i]`, at first $1$', why: 'Each new station adds one part.', right: true },
            { text: 'The places of all new stations', why: 'Spread evenly, they follow from the number of parts.' },
            { text: 'Whether it has a station already', why: 'A stretch can get several.' }
          ],
          code: [...plan.slice(0, 3), '    find the worst stretch, give it one more part', '  return largest gap(i) / parts[i]'],
          added: [1, 2, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'Stretch A has length $12$ and $3$ parts, stretch B has length $5$ and $1$ part. Which is worse?',
          answer: 'B: its part has length $5$, those of A only $4$.',
          choices: [
            { text: 'B', why: '$5 / 1 = 5$ is more than $12 / 3 = 4$.', right: true },
            { text: 'A, because it is longer', why: 'It is split already. Compare the parts.' },
            { text: 'Both are equally bad', why: '$4$ and $5$ are different.' }
          ],
          code: plan,
          added: [3, 4, 5, 6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: '$k$ is $0$. What is the answer?',
          answer: 'The longest stretch as it is.',
          choices: [
            { text: 'The largest distance between neighbours now', why: 'Every stretch still has one part.', right: true },
            { text: '$0$', why: 'Without new stations nothing gets shorter.' },
            { text: 'The length of the whole road', why: 'The old stations are still there.' }
          ],
          code: plan,
          added: [2, 8]
        }
      ],
      generateSteps({ places, k }) {
        const gaps = places.slice(1).map((p, i) => p - places[i]);
        const parts = gaps.map(() => 1);
        const steps = [];
        let asks = 0;
        const each = (i) => gaps[i] / parts[i];
        const push = (o, hot = []) => steps.push({ items: [], grid: cells([['stretch', ...gaps.map((_, i) => `${places[i]} to ${places[i + 1]}`)], ['length', ...gaps], ['parts', ...parts], ['each part', ...gaps.map((_, i) => two(each(i)))]], hot.flatMap((i) => [[2, i + 1], [3, i + 1]])), ...o });
        push({ say: `The stations at ${places.join(', ')} leave ${gaps.length} ${gaps.length === 1 ? 'stretch' : 'stretches'}. ${k === 0 ? 'Nothing may be built.' : `${k} more may be built.`}`, pseudoLine: 1, cppLine: [5, 6] });
        for (let r = 0; r < k; r++) {
          let worst = 0;
          for (let i = 1; i < gaps.length; i++) if (each(i) > each(worst)) worst = i;
          const tie = gaps.some((_, i) => i !== worst && each(i) === each(worst));
          if (asks < 3 && gaps.length > 1 && !tie) {
            asks++;
            push({
              say: `Station ${r + 1} of ${k}.`, pseudoLine: [3, 4, 5, 6], cppLine: [8, 9, 10, 11, 12, 13],
              ask: ask(`The parts now have the lengths ${gaps.map((_, i) => two(each(i))).join(', ')}. Which stretch gets the next station?`, [`The one of length ${gaps[worst]}`, 'Its parts are the longest.', true], ...gaps.map((g, i) => [`The one of length ${g}`, `Its parts have only ${two(each(i))}.`]), ['None, they are short enough', 'Every station should make the worst part shorter.'], ['The last one, always', 'Only the length of the parts counts.'])
            });
          }
          const old = two(each(worst));
          parts[worst]++;
          push({ say: `The stretch ${places[worst]} to ${places[worst + 1]} has the longest parts, ${old}. Now it has ${parts[worst]} parts of ${two(each(worst))}.`, pseudoLine: 7, cppLine: 16 }, [worst]);
        }
        const answer = Math.max(...gaps.map((_, i) => each(i)));
        if (!asks) push({ say: 'Now compare the parts.', pseudoLine: 8, cppLine: [18, 19, 20], ask: ask('What is asked for in the end?', ['The longest part of all', 'Nobody should have to drive further than necessary.', true], ['The shortest part of all', 'The worst distance counts, not the best.'], ['The average part', 'An average hides the worst distance.']) });
        push({ say: `The longest part is ${two(answer)}.`, pseudoLine: 8, cppLine: [18, 19, 20, 22], result: two(answer) }, gaps.map((_, i) => i).filter((i) => each(i) === answer));
        return steps;
      }
    },
    {
      id: 'search-the-distance',
      name: 'Search for the distance',
      wasteful: 'Placing the stations one by one takes long when there are very many. You can ask for the distance directly.',
      idea: 'Guess a distance $d$ and count how many stations it needs. If at most $k$, try a smaller one, else a larger one. Halve until the result is exact enough.',
      hasCallStack: false,
      pseudo: searchPlan,
      cpp: [
        '#include <algorithm>',
        '#include <cmath>',
        '#include <vector>',
        'using namespace std;',
        '',
        'long long stationsNeeded(const vector<int>& places, double d) {',
        '    long long count = 0;',
        '    for (int i = 1; i < (int)places.size(); i++) {',
        '        count += (long long)ceil((places[i] - places[i - 1]) / d) - 1;',
        '    }',
        '    return count;',
        '}',
        '',
        'double smallestGap(const vector<int>& places, int k) {',
        '    double low = 0;',
        '    double high = 0;',
        '    for (int i = 1; i < (int)places.size(); i++) {',
        '        high = max(high, (double)(places[i] - places[i - 1]));',
        '    }',
        '    for (int round = 0; round < 60; round++) {',
        '        double mid = (low + high) * 0.5;',
        '        if (stationsNeeded(places, mid) <= k) {',
        '            high = mid;',
        '        } else {',
        '            low = mid;',
        '        }',
        '    }',
        '    return high;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Turn the question round. What is easy to answer?',
          answer: 'How many stations are needed if no distance may be larger than $d$?',
          choices: [
            { text: 'For a given $d$: how many stations are needed?', why: 'Each stretch can be counted by itself.', right: true },
            { text: 'For a given $k$: what is the best distance?', why: 'That is the hard question itself.' },
            { text: 'Where does the first station stand?', why: 'That does not lead to a test.' }
          ],
          code: ['for a distance d, count the stations it needs; look for the smallest d that needs at most k'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Test the middle distance and halve the range.',
          choices: [
            { text: 'Halve the range of possible distances', why: 'If $d$ is enough, every larger distance is enough too.', right: true },
            { text: 'Make $d$ smaller by $1$ each time', why: 'The best distance need not be a whole number.' },
            { text: 'Build one more station each time', why: 'That was the first method.' }
          ],
          code: ['low = 0, high = largest stretch', 'repeat:', '  test the middle distance and keep one half'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A stretch of $10$ may have parts of at most $4$. How many stations does it need?',
          answer: '$2$: three parts, for $10 / 4$ rounded up is $3$.',
          choices: [
            { text: '$2$', why: 'Three parts need two stations between them.', right: true },
            { text: '$3$', why: 'That is the number of parts.' },
            { text: '$1$', why: 'Two parts of $5$ would be too long.' }
          ],
          code: ['low = 0, high = largest stretch', 'repeat:', '  need = sum over all stretches of (length / mid rounded up) - 1', '  need <= k: high = mid, otherwise low = mid'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why `high = mid` and not `mid - 1`?',
          answer: 'Between two decimals there are always more. Nothing may be skipped.',
          choices: [
            { text: 'Because the answer can be any decimal number', why: 'The range is only halved, never stepped over.', right: true },
            { text: 'Because `mid` has not been tested', why: 'It has just been tested.' },
            { text: 'Because `high` must stay a whole number', why: 'It need not be one.' }
          ],
          code: [...searchPlan.slice(0, 10), '    enough: high = mid, otherwise low = mid', '  return high'],
          added: [1, 2, 3, 6, 7, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'Distance `mid` needs exactly $k$ stations. What do you do?',
          answer: 'It is enough. Look for a smaller one.',
          choices: [
            { text: '`high = mid`', why: 'A slightly smaller distance may also need only $k$.', right: true },
            { text: 'Return `mid` at once', why: 'It may not be the smallest distance with $k$ stations.' },
            { text: '`low = mid`', why: 'That is for distances that need too many stations.' }
          ],
          code: searchPlan,
          added: [10, 11, 12, 13]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'When do you stop halving?',
          answer: 'After a fixed number of rounds, when the range is tiny.',
          choices: [
            { text: 'After $60$ rounds, for example', why: 'Then the range is smaller than any rounding error that matters.', right: true },
            { text: 'When `low == high`', why: 'With decimals this may never happen exactly.' },
            { text: 'After $k$ rounds', why: 'The number of stations has nothing to do with exactness.' }
          ],
          code: searchPlan,
          added: [8, 14]
        }
      ],
      generateSteps({ places, k }) {
        const gaps = places.slice(1).map((p, i) => p - places[i]);
        const steps = [];
        let low = 0;
        let high = Math.max(...gaps);
        let asks = 0;
        const need = (d) => gaps.map((g) => Math.ceil(g / d) - 1);
        const push = (d, o) => steps.push({ items: [], grid: cells([['length', ...gaps], ...(d ? [['stations', ...need(d)]] : [])]), vars: { k, low: two(low), high: two(high), ...(d ? { mid: two(d) } : {}) }, ...o });
        push(0, { say: `The answer lies between 0 and the longest stretch, ${high}.`, pseudoLine: [6, 7], cppLine: [14, 15, 16, 17] });
        for (let round = 0; round < 60; round++) {
          const mid = (low + high) / 2;
          const n = need(mid).reduce((s, x) => s + x, 0);
          const ok = n <= k;
          if (round < 5) {
            const o = { say: `With at most ${two(mid)} between stations, ${n} ${n === 1 ? 'is' : 'are'} needed.`, pseudoLine: [9, 10], cppLine: [20, 21] };
            if (asks < 3) {
              asks++;
              o.ask = ask(`A distance of ${two(mid)} needs ${n} ${n === 1 ? 'station' : 'stations'}, and you may build ${k}. Where is the answer?`, [`At ${two(mid)} or below`, ok ? 'It is enough, and a smaller one may be enough too.' : 'Smaller distances need even more stations.', ok], [`Above ${two(mid)}`, ok ? 'Larger distances are enough too, but not the smallest.' : 'This distance needs too many stations.', !ok], ['That cannot be said', 'The number of stations decides it.']);
            }
            push(mid, o);
          }
          if (ok) high = mid;
          else low = mid;
          if (round < 5) push(0, { say: ok ? `Enough. Go on below ${two(mid)}.` : `Too many. Go on above ${two(mid)}.`, pseudoLine: ok ? 11 : [12, 13], cppLine: ok ? 22 : [23, 24] });
        }
        push(0, { say: `The other rounds do the same and make the range tiny. The answer is ${two(high)}.`, pseudoLine: 14, cppLine: 27, result: two(high) });
        return steps;
      }
    }
  ],
  slips: [
    'Splitting the longest stretch in half and treating the halves as new stretches. Stations in one stretch must be spread evenly.',
    'Comparing the full lengths and forgetting into how many parts they are split.',
    'Halving with whole numbers. The best distance is often a decimal.'
  ],
  quiz: [
    {
      q: 'One stretch of $12$ and $2$ new stations. What is the largest distance afterwards?',
      choices: [
        { text: '$4$', why: 'Two stations make three equal parts.', right: true },
        { text: '$6$', why: 'That would be with one station.' },
        { text: '$3$', why: 'That would need three stations.' }
      ]
    },
    {
      q: 'The stretches are $9$ and $8$, and you build $2$ stations. What is the largest distance?',
      choices: [
        { text: '$4.5$', why: 'First the $9$ is split, then the $8$. The parts have $4.5$ and $4$.', right: true },
        { text: '$8$', why: 'The second station goes to the $8$.' },
        { text: '$3$', why: 'Both stations in the $9$ would leave the $8$ whole.' }
      ]
    },
    {
      q: 'There may be a million new stations. Which method do you take?',
      choices: [
        { text: 'Searching for the distance', why: 'It needs about $60$ rounds, no matter how large $k$ is.', right: true },
        { text: 'Helping the worst stretch a million times', why: 'Each time all stretches are looked at.' },
        { text: 'Neither can do it', why: 'The search does not depend on $k$.' }
      ]
    }
  ],
  cost: {
    time: '$O(60 \\cdot n)$',
    timeExplain: 'Each of the $60$ rounds counts over $n$ stretches. Helping the worst stretch takes $O(k \\cdot n)$.',
    space: '$O(1)$',
    spaceExplain: 'The search needs only a few numbers. The first method stores one number for each stretch.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/minimise-max-distance-to-gas-stations',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/heaps-and-priority-queues/minimize-maximum-distance-between-gas-stations'
  }
};
