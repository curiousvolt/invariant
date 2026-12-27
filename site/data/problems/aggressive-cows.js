export default {
  slug: 'aggressive-cows',
  topic: 'binary-search',
  title: 'Aggressive Cows',
  summary: 'Place $k$ cows in stalls that stand at given positions on a line, so that the two closest cows are as far apart as possible. Return that smallest distance.',
  defaultInput: { stalls: [1, 2, 4, 8, 9], k: 3 },
  extraInputs: [{ stalls: [3, 9], k: 2 }, { stalls: [5, 1, 3], k: 3 }, { stalls: [10, 1, 2, 7, 5], k: 3 }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 2);
    const set = new Set();
    while (set.size < n) set.add(1 + Math.floor(Math.random() * 18));
    return { stalls: [...set], k: 2 + Math.floor(Math.random() * 3) };
  },
  expected({ stalls, k }) {
    const a = [...stalls].sort((x, y) => x - y);
    let best = 0;
    const pick = (i, chosen) => {
      if (chosen.length === k) {
        let gap = Infinity;
        for (let j = 1; j < k; j++) gap = Math.min(gap, chosen[j] - chosen[j - 1]);
        best = Math.max(best, gap);
        return;
      }
      for (let j = i; j < a.length; j++) pick(j + 1, [...chosen, a[j]]);
    };
    pick(0, []);
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  auto ref = [](vector<int> a, int k) {',
    '    sort(a.begin(), a.end());',
    '    int n = a.size(), best = 0;',
    '    for (int m = 0; m < (1 << n); ++m) {',
    '      if (__builtin_popcount(m) != k) continue;',
    '      int last = -1, gap = 2000000000;',
    '      for (int i = 0; i < n; ++i) if (m >> i & 1) { if (last >= 0) gap = min(gap, a[i] - a[last]); last = i; }',
    '      best = max(best, gap);',
    '    }',
    '    return best;',
    '  };',
    '  vector<pair<vector<int>, int>> fixed = {{{1, 2, 4, 8, 9}, 3}, {{0, 3, 4, 7, 10, 9}, 4}, {{4, 2, 1, 3, 6}, 2}, {{5, 6}, 2}, {{0, 1000000000}, 2}, {{1, 2, 3}, 3}};',
    '  for (auto& f : fixed) if (largestGap(f.first, f.second) != ref(f.first, f.second)) return 1;',
    '  for (int t = 0; t < 200; ++t) {',
    '    set<int> s;',
    '    int n = 2 + rand() % 8;',
    '    while ((int)s.size() < n) s.insert(rand() % 60);',
    '    vector<int> a(s.begin(), s.end());',
    '    for (int i = n - 1; i > 0; --i) swap(a[i], a[rand() % (i + 1)]);',
    '    int k = 2 + rand() % (n - 1);',
    '    if (largestGap(a, k) != ref(a, k)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'This time the answers go yes, yes, no, no, and you want the last yes.',
    uses: [
      { title: 'Spacing things out', detail: 'Put a fixed number of benches on the allowed spots of a path, so that no two stand too close together.' },
      { title: 'Safe distances', detail: 'Choose places for noisy machines so that the closest two are as far apart as possible.' }
    ]
  },
  story: {
    title: 'Why the first cow goes to the first stall',
    text: 'To test a distance, put the first cow in the leftmost stall, and every next cow in the first stall that is far enough. Could a different start be better? Move the first cow of any good placement to the leftmost stall. The gap to the second cow can only grow, so the placement stays good. The same argument works for every cow after it.'
  },
  guessFirst: {
    question: 'You can place $3$ cows with a distance of at least $3$. What about a distance of at least $2$?',
    choices: [
      'It depends on the stalls',
      'It never works, because the cows would have to move',
      'It works for sure, even with the same placement'
    ],
    correctIndex: 2,
    explanation: 'Cows that are at least $3$ apart are also at least $2$ apart. So if a distance works, every smaller one works too, and that is what makes halving possible.'
  },
  onlyOneNote: 'Trying the distances $1, 2, 3, \\dots$ one by one is right as well, as in the first approach of "Koko eating bananas". The new thing here is that you look for the last yes and not for the first.',
  approaches: [
    {
      id: 'search-the-distance',
      name: 'Binary search on the distance',
      wasteful: null,
      idea: 'Sort the stalls. Keep one distance that surely works and one that surely fails. Test the middle by placing cows from the left, until the two are neighbours.',
      hasCallStack: false,
      pseudo: [
        'procedure canPlace(stalls, k, gap):',
        '  placed = 1',
        '  last = stalls[0]',
        '  for each s in stalls:',
        '    if s - last >= gap:',
        '      placed = placed + 1',
        '      last = s',
        '  return placed >= k',
        'procedure largestGap(stalls, k):',
        '  sort stalls',
        '  works = 1',
        '  fails = stalls[length of stalls - 1] - stalls[0] + 1',
        '  while fails - works > 1:',
        '    mid = works + (fails - works) / 2',
        '    if canPlace(stalls, k, mid):',
        '      works = mid',
        '    else:',
        '      fails = mid',
        '  return works'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'bool canPlace(const vector<int>& stalls, int k, int gap) {',
        '    int placed = 1;',
        '    int last = stalls[0];',
        '    for (int s : stalls) {',
        '        if (s - last >= gap) {',
        '            placed++;',
        '            last = s;',
        '        }',
        '    }',
        '    return placed >= k;',
        '}',
        '',
        'int largestGap(vector<int> stalls, int k) {',
        '    sort(stalls.begin(), stalls.end());',
        '    int works = 1;',
        '    int fails = stalls.back() - stalls.front() + 1;',
        '    while (fails - works > 1) {',
        '        int mid = works + (fails - works) / 2;',
        '        if (canPlace(stalls, k, mid)) {',
        '            works = mid;',
        '        } else {',
        '            fails = mid;',
        '        }',
        '    }',
        '    return works;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: '"What is the largest possible smallest distance?" is hard to think about. Which easier question can you ask?',
          answer: '"Can I place all cows so that neighbours are at least this far apart?"',
          choices: [
            { text: 'Is a distance of at least this much possible?', why: 'You place cows from the left and see whether they all fit.', right: true },
            { text: 'Which stalls are the best ones?', why: 'There are far too many ways to choose.' },
            { text: 'How far is the first stall from the last?', why: 'That is only an upper limit.' }
          ],
          code: ['guess a distance, test it by placing cows from the left, and halve the range'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'For the test you walk past the stalls from left to right. What must be true before you can do that?',
          answer: 'The stalls must be sorted. The task may give them in any order.',
          choices: [
            { text: 'The stalls are sorted by position', why: 'Only then is the next stall in the list also the next one on the line.', right: true },
            { text: 'The number of cows is even', why: 'Any number of cows works.' },
            { text: 'The stalls are equally spaced', why: 'They are not, and that is the point of the task.' }
          ],
          code: ['sort stalls', 'while there is a distance left to test:', '  test the middle distance', '  for each stall: place a cow if it is far enough from the last one'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The distance to test is $3$. The last cow is at $1$, and the next stalls are at $2$, $4$ and $8$. Where does the next cow go?',
          answer: 'To $4$, the first stall that is at least $3$ away.',
          choices: [
            { text: 'To $4$', why: '$4 - 1 = 3$ is far enough, and going further would waste room.', right: true },
            { text: 'To $2$', why: 'It is only $1$ away.' },
            { text: 'To $8$', why: 'It works, but it leaves less room for the cows that follow.' }
          ],
          code: ['procedure canPlace(stalls, k, gap):', '  for each s in stalls:', '    if s - last >= gap:', '      placed = placed + 1', '      last = s'],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does the test need to remember while it walks?',
          answer: 'Where the last cow stands and how many are placed. The first cow is already in the first stall.',
          choices: [
            { text: 'The last cow\'s position and the number of cows', why: 'The next cow only has to be far from the last one.', right: true },
            { text: 'The positions of all the cows', why: 'Earlier cows are even further away.' },
            { text: 'The number of empty stalls', why: 'It does not tell you whether the next stall is far enough.' }
          ],
          code: ['procedure canPlace(stalls, k, gap):', '  placed = 1', '  last = stalls[0]', '  for each s in stalls:', '    if s - last >= gap:', '      placed = placed + 1', '      last = s', '  return placed >= k'],
          added: [1, 2, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'The middle distance works. Which end do you move?',
          answer: '`works` moves up to the middle. A larger distance may work too.',
          choices: [
            { text: 'Move `works` up to the middle', why: 'You want the largest distance that works, so look above it.', right: true },
            { text: 'Move `fails` down to the middle', why: 'It has just worked, so it cannot be marked as failing.' },
            { text: 'Stop, the middle is the answer', why: 'You have not tested anything larger.' }
          ],
          code: ['procedure largestGap(stalls, k):', '  sort stalls', '  works = 1', '  fails = a distance that is surely too large', '  while fails - works > 1:', '    mid = works + (fails - works) / 2', '    if canPlace(stalls, k, mid):', '      works = mid', '    else:', '      fails = mid', '  return works'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Which distance surely fails for $2$ or more cows?',
          answer: 'One more than the distance from the first to the last stall. No two stalls are that far apart.',
          choices: [
            { text: 'Last stall minus first stall, plus $1$', why: 'Not even two cows can be that far apart.', right: true },
            { text: 'Last stall minus first stall', why: 'With two cows this works, so it must not start as failing.' },
            { text: 'The number of stalls', why: 'Stalls can be much further apart than their number.' }
          ],
          code: ['procedure canPlace(stalls, k, gap):', '  placed = 1', '  last = stalls[0]', '  for each s in stalls:', '    if s - last >= gap:', '      placed = placed + 1', '      last = s', '  return placed >= k', 'procedure largestGap(stalls, k):', '  sort stalls', '  works = 1', '  fails = stalls[length of stalls - 1] - stalls[0] + 1', '  while fails - works > 1:', '    mid = works + (fails - works) / 2', '    if canPlace(stalls, k, mid):', '      works = mid', '    else:', '      fails = mid', '  return works'],
          added: [11]
        }
      ],
      generateSteps({ stalls, k }) {
        const arr = stalls.map((val, id) => ({ id, val }));
        const steps = [];
        const push = (o) => steps.push({ items: arr.map((it) => ({ ...it })), ...o });
        push({ say: `The stalls stand at these positions. Place ${k} cows.`, vars: { k }, pseudoLine: 8, cppLine: 16 });
        arr.sort((a, b) => a.val - b.val);
        const a = arr.map((it) => it.val);
        let works = 1;
        let fails = a[a.length - 1] - a[0] + 1;
        push({ say: `Sort the stalls. Distance 1 always works. Distance ${fails} fails, because even the two outer stalls are only ${fails - 1} apart.`, vars: { k, works, fails }, pseudoLine: [9, 10, 11], cppLine: [17, 18, 19] });
        let asks = 0;
        const cow = (list) => Object.fromEntries(list.map((i) => [i, 'cow']));
        while (fails - works > 1) {
          const mid = works + Math.floor((fails - works) / 2);
          const at = [0];
          push({ say: `Test distance ${mid}. The first cow goes into the first stall.`, vars: { k, works, fails, mid }, pseudoLine: [13, 1, 2], cppLine: [21, 5, 6], active: [0], found: [0], special: cow(at) });
          for (let i = 1; i < a.length; i++) {
            const last = a[at[at.length - 1]];
            const far = a[i] - last >= mid;
            if (asks < 1 && !far) {
              asks++;
              push({
                say: `The last cow is at ${last}. The next stall is at ${a[i]}.`,
                ask: {
                  q: `You are testing distance ${mid}. The last cow is at ${last} and the next stall is at ${a[i]}. Does a cow go there?`,
                  choices: [
                    { text: 'It stays empty', why: `${a[i]} - ${last} = ${a[i] - last}, which is less than ${mid}.`, right: true },
                    { text: 'A cow goes there', why: `It would be only ${a[i] - last} away from the last cow.` },
                    { text: 'The last cow moves there', why: 'Moving to the right leaves less room for the others.' }
                  ]
                },
                vars: { mid, placed: at.length }, pseudoLine: 4, cppLine: 8, active: [i], found: [...at], special: cow(at)
              });
            }
            if (far) at.push(i);
            push({ say: far ? `${a[i]} - ${last} = ${a[i] - last} is at least ${mid}. Place cow ${at.length} there.` : `${a[i]} - ${last} = ${a[i] - last} is less than ${mid}. Leave this stall empty.`, vars: { mid, placed: at.length }, pseudoLine: far ? [4, 5, 6] : 4, cppLine: far ? [8, 9, 10] : 8, active: [i], found: [...at], special: cow(at) });
          }
          const ok = at.length >= k;
          if (asks < 4) {
            asks++;
            push({
              say: `With distance ${mid}, there is room for ${at.length} cow${at.length === 1 ? '' : 's'}.`,
              ask: {
                q: `Distance ${mid} has room for ${at.length} cow${at.length === 1 ? '' : 's'}, and you need ${k}. What do you learn?`,
                choices: [
                  { text: `${mid} works, so look for something larger`, why: ok ? 'You want the largest distance that works.' : `${at.length} is less than ${k}.`, right: ok },
                  { text: `${mid} fails, and so does everything larger`, why: ok ? `${at.length} cows are enough.` : 'A larger distance never leaves room for more cows.', right: !ok },
                  { text: 'Nothing about other distances', why: 'If a distance works, all smaller ones do. If it fails, all larger ones do.' }
                ]
              },
              vars: { k, works, fails, mid }, pseudoLine: 14, cppLine: 22, found: [...at], special: cow(at)
            });
          }
          if (ok) works = mid;
          else fails = mid;
          push({ say: ok ? `Distance ${mid} works. works becomes ${works}.` : `Distance ${mid} fails. fails becomes ${fails}.`, vars: { k, works, fails, mid }, pseudoLine: ok ? [14, 15] : [16, 17], cppLine: ok ? [22, 23] : [24, 25], found: [...at], special: cow(at) });
        }
        push({ say: `${works} works and ${fails} fails, with nothing in between. The answer is ${works}.`, vars: { k, works, fails }, pseudoLine: 18, cppLine: 28, result: works });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting to sort the stalls.',
    'Measuring from the stall just before and not from the last cow.',
    'Moving the wrong end. You are looking for the largest distance that works, so a success moves you up.'
  ],
  quiz: [
    {
      q: 'The stalls are at [1, 5, 9] and there are $2$ cows. What is the answer?',
      choices: [
        { text: '$8$', why: 'Put them in the two outer stalls.', right: true },
        { text: '$4$', why: 'That is for three cows, or for neighbours.' },
        { text: '$9$', why: 'That is a position, not a distance.' }
      ]
    },
    {
      q: 'There are as many cows as stalls, at [2, 3, 7]. What is the answer?',
      choices: [
        { text: '$1$', why: 'Every stall is used, and the closest two are 2 and 3.', right: true },
        { text: '$4$', why: 'That is the gap between 3 and 7, but 2 and 3 are closer.' },
        { text: '$5$', why: 'That is only the distance between the outer two.' }
      ]
    },
    {
      q: 'Distance $6$ fails and distance $4$ works. How many more tests do you need?',
      choices: [
        { text: 'One, for distance $5$', why: 'After it, the largest that works is known.', right: true },
        { text: 'None, the answer is $4$', why: '5 might work as well.' },
        { text: 'All distances above $6$', why: 'They fail for sure.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log n + n \\log d)$',
    timeExplain: 'Sorting $n$ stalls, and then one walk for each test. With $d$ as the distance between the outer stalls, there are about $\\log_2 d$ tests.',
    space: '$O(n)$',
    spaceExplain: 'The code sorts its own copy of the stalls. The search itself keeps only a few numbers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/aggressive-cows',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search/aggressive-cows'
  }
};
