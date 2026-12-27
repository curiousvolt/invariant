export default {
  slug: 'jump-game-ii',
  topic: 'greedy',
  title: 'Jump Game II',
  summary: 'You stand on the first square. The number on a square says how many squares forward you may jump from it at most. The last square can always be reached. Find the fewest jumps needed.',
  defaultInput: [2, 3, 1, 1, 2, 1, 4],
  extraInputs: [[0], [1, 1], [5, 1, 1, 1], [1, 2, 1, 1]],
  breakIt: false,
  makeInput() {
    const n = 6 + Math.floor(Math.random() * 3);
    return Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 3));
  },
  expected(nums) {
    const n = nums.length;
    const dist = Array(n).fill(Infinity);
    dist[0] = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j <= i + nums[i] && j < n; j++) dist[j] = Math.min(dist[j], dist[i] + 1);
    return n ? dist[n - 1] : 0;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    int n = a.size();',
    '    vector<int> d(n, 1000000);',
    '    d[0] = 0;',
    '    for (int i = 0; i < n; ++i) for (int j = i + 1; j <= i + a[i] && j < n; ++j) d[j] = min(d[j], d[i] + 1);',
    '    return d[n - 1];',
    '  };',
    '  vector<vector<int>> fixed = {{0}, {1, 0}, {2, 3, 1, 1, 4}, {2, 3, 0, 1, 4}, {5, 1, 1, 1}, {1, 1, 1, 1}, {3, 0, 0, 1}};',
    '  for (auto& a : fixed) if (fewestJumps(a) != ref(a)) return 1;',
    '  for (int t = 0; t < 600; ++t) {',
    '    vector<int> a(1 + rand() % 20);',
    '    for (int& x : a) x = rand() % 5;',
    '    if (ref(a) >= 1000000) continue;',
    '    if (fewestJumps(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Do not plan the jumps. Ask which squares you can reach with one jump, with two jumps, with three.',
    uses: [
      { title: 'Fewest stops', detail: 'Each charging point lets you drive some distance. With how few stops can you reach the end of the road?' },
      { title: 'Spreading in rounds', detail: 'A message is passed on in rounds, and each person can call people up to a certain distance ahead. How many rounds until the last one has it?' }
    ]
  },
  story: {
    title: 'Waves, like water running along a floor',
    text: 'The squares you can reach with one jump form one unbroken stretch. Those that need two jumps form the next stretch, right behind it, and so on. So the board falls into zones: zone $0$, zone $1$, zone $2$. The answer is the number of the zone in which the last square lies. This is the same idea as breadth-first search, but no queue is needed, because each zone is a stretch.'
  },
  guessFirst: {
    question: 'The squares hold $[2, 3, 1, 1, 4]$. From the first square you may jump $1$ or $2$. Which is better?',
    choices: ['$1$, onto the $3$', '$2$, because longer jumps save time', 'It makes no difference'],
    correctIndex: 0,
    explanation: 'From the $3$ you get straight to the end, so two jumps are enough. The longer jump lands on a $1$, and then you need three jumps in all.'
  },
  onlyOneNote: 'Working out the fewest jumps for every square from all squares before it also gives the right answer, but takes up to $n^2$ steps. The zones give it in one walk.',
  approaches: [
    {
      id: 'zones',
      name: 'Zones of equal jumps',
      wasteful: null,
      idea: 'Walk along the squares. Keep the end of the zone you can reach with the jumps made so far, and the furthest square that one more jump could reach. At the end of a zone, make that jump.',
      hasCallStack: false,
      pseudo: [
        'jumps = 0',
        'zoneEnd = 0',
        'far = 0',
        'for i from 0 to n - 2:',
        '  far = max(far, i + nums[i])',
        '  if i == zoneEnd:',
        '    jumps = jumps + 1',
        '    zoneEnd = far',
        'return jumps'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int fewestJumps(const vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    int jumps = 0;',
        '    int zoneEnd = 0;',
        '    int far = 0;',
        '    for (int i = 0; i < n - 1; ++i) {',
        '        far = max(far, i + nums[i]);',
        '        if (i == zoneEnd) {',
        '            jumps++;',
        '            zoneEnd = far;',
        '        }',
        '    }',
        '    return jumps;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'With one jump you can reach squares $1$ and $2$. How do you find everything that two jumps can reach?',
          answer: 'Look at both squares and take the furthest that either of them reaches.',
          choices: [
            { text: 'Take the furthest reach of squares $1$ and $2$', why: 'You are free to use whichever is better, and everything up to there is covered.', right: true },
            { text: 'Take the reach of square $2$ only', why: 'Square $1$ may hold a larger number.' },
            { text: 'Double the first jump', why: 'Each square has its own number.' }
          ],
          code: ['find how far you get with 1 jump, then with 2 jumps, and so on, until the end is covered'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Each zone has several squares. How often is each square looked at?',
          answer: 'Once. The zones lie one behind the other, so a single walk passes through all of them.',
          choices: [
            { text: 'Once', why: 'One loop over the squares is enough.', right: true },
            { text: 'Once for each jump', why: 'A square belongs to one zone only.' },
            { text: 'Only the best square of each zone', why: 'You find the best one only by looking at all of them.' }
          ],
          code: ['for each square i, from left to right:', '  see how far one more jump from here gets you', '  at the end of the zone: make a jump'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You are on square $3$, which holds $2$, and `far` is $6$. What is `far` now?',
          answer: 'Still $6$, since $3 + 2 = 5$ is less.',
          choices: [
            { text: '$6$', why: 'An earlier square of this zone reaches further.', right: true },
            { text: '$5$', why: '`far` keeps the best reach and never goes back.' },
            { text: '$8$', why: 'The jump is counted from square $3$, not from `far`.' }
          ],
          code: ['for each square i, from left to right:', '  far = max(far, i + nums[i])', '  at the end of the zone: make a jump'],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why are two borders needed, `zoneEnd` and `far`?',
          answer: '`zoneEnd` is how far the jumps made so far can take you. `far` is how far one more jump could take you.',
          choices: [
            { text: 'One is for the jumps already made, the other for one more jump', why: 'Only when the current zone is used up does the second border become the first.', right: true },
            { text: 'One counts from the left, the other from the right', why: 'Both are positions counted from the left.' },
            { text: 'They are always the same', why: 'At the start of a zone, `far` soon runs ahead.' }
          ],
          code: ['jumps = 0', 'zoneEnd = 0', 'far = 0', 'for each square i, from left to right:', '  far = max(far, i + nums[i])', '  at the end of the zone: make a jump'],
          added: [0, 1, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'You stand on the last square of the zone and have to go on. What do you do?',
          answer: 'Count one more jump, and let the new zone end at `far`.',
          choices: [
            { text: 'Count a jump, and set `zoneEnd` to `far`', why: 'All squares of the zone have been looked at, so `far` is the best that one more jump can do.', right: true },
            { text: 'Count `nums[i]` jumps', why: 'That number is a distance.' },
            { text: 'Count a jump, and set `zoneEnd` to $i + 1$', why: 'You would waste a jump that could go further.' }
          ],
          code: ['jumps = 0', 'zoneEnd = 0', 'far = 0', 'for each square i, from left to right:', '  far = max(far, i + nums[i])', '  if i == zoneEnd:', '    jumps = jumps + 1', '    zoneEnd = far'],
          added: [5, 6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why does the loop stop before the last square?',
          answer: 'Once you are there, no jump is needed. If the last square is also the end of a zone, the loop would count one jump too many.',
          choices: [
            { text: 'On the last square no further jump is needed', why: 'With one more turn, a zone ending exactly there would add a jump.', right: true },
            { text: 'The last square has no number', why: 'It has one, but it is never used.' },
            { text: 'To save time', why: 'One turn costs nothing. The answer would be wrong.' }
          ],
          code: ['jumps = 0', 'zoneEnd = 0', 'far = 0', 'for i from 0 to n - 2:', '  far = max(far, i + nums[i])', '  if i == zoneEnd:', '    jumps = jumps + 1', '    zoneEnd = far', 'return jumps'],
          added: [3, 8]
        }
      ],
      generateSteps(nums) {
        const items = nums.map((val, id) => ({ id, val }));
        const n = nums.length;
        const steps = [];
        let jumps = 0;
        let zoneEnd = 0;
        let zoneStart = 0;
        let far = 0;
        let asks = 0;
        const push = (o) => steps.push({
          items: items.map((it) => ({ ...it })),
          range: [Math.min(zoneStart, n - 1), Math.min(zoneEnd, n - 1)],
          sorted: Array.from({ length: Math.min(zoneStart, n) }, (_, t) => t),
          ...o
        });
        push({ say: 'Zone 0 is just the first square. No jump has been made.', vars: { jumps, zoneEnd, far }, pseudoLine: [0, 1, 2], cppLine: [6, 7, 8] });
        for (let i = 0; i < n - 1; i++) {
          const old = far;
          far = Math.max(far, i + nums[i]);
          push({ say: `Square ${i} reaches ${i} + ${nums[i]} = ${i + nums[i]}. ${far > old ? `The furthest is now ${far}.` : `The furthest stays ${far}.`}`, vars: { i, jumps, zoneEnd, far }, pseudoLine: 4, cppLine: 10, active: [i], compare: [i], pointers: { i } });
          const atEnd = i === zoneEnd;
          if (asks < 3 && (i > 0 || n === 2)) {
            asks++;
            push({
              say: `You are on square ${i}. The zone ends at square ${zoneEnd}, and one more jump could reach ${far}.`,
              ask: {
                q: `Square ${i}, zone end ${zoneEnd}, furthest reach ${far}. Do you count a jump now?`,
                choices: [
                  { text: 'Count one now', why: atEnd ? 'The zone is used up, so the next square needs one more jump.' : `Squares up to ${zoneEnd} are covered by the jumps already counted.`, right: atEnd },
                  { text: 'Not yet, the zone goes on', why: atEnd ? `Square ${i} is the end of the zone.` : 'Later squares of this zone may reach even further.', right: !atEnd },
                  { text: `Count one for each square up to ${far}`, why: 'One jump covers all squares of the next zone.' }
                ]
              },
              vars: { i, jumps, zoneEnd, far }, pseudoLine: 5, cppLine: 11, active: [i], pointers: { i }
            });
          }
          if (atEnd) {
            jumps++;
            zoneStart = zoneEnd + 1;
            zoneEnd = far;
            push({ say: `The zone is used up. Jump ${jumps} opens the zone from square ${zoneStart} to square ${Math.min(zoneEnd, n - 1)}.`, vars: { i, jumps, zoneEnd, far }, pseudoLine: [5, 6, 7], cppLine: [11, 12, 13], active: [i], pointers: { i } });
          }
        }
        push({ say: n > 1 ? `The last square lies in zone ${jumps}, so ${jumps} jump${jumps === 1 ? ' is' : 's are'} enough.` : 'You are already on the last square. No jump is needed.', vars: { jumps }, pseudoLine: 8, cppLine: 16, found: n ? [n - 1] : [], result: jumps });
        return steps;
      }
    }
  ],
  slips: [
    'Always making the longest jump. What counts is how far the next jump can go from where you land.',
    'Running the loop up to the last square, which can add a jump.',
    'Counting a jump each time `far` grows. A jump is counted only when the zone ends.'
  ],
  quiz: [
    {
      q: 'The squares hold [5, 1, 1, 1]. How many jumps are needed?',
      choices: [
        { text: '$1$', why: 'From the first square you can reach the end directly.', right: true },
        { text: '$3$', why: 'That is one step at a time.' },
        { text: '$5$', why: 'The number is a distance, not a count of jumps.' }
      ]
    },
    {
      q: 'All squares hold $1$ and there are $6$ squares. How many jumps are needed?',
      choices: [
        { text: '$5$', why: 'Each jump moves you one square, and the last is 5 squares away.', right: true },
        { text: '$6$', why: 'You already stand on the first square.' },
        { text: '$1$', why: 'A 1 lets you move only one square.' }
      ]
    },
    {
      q: 'Zone $1$ covers squares $1$ to $3$. They hold $2$, $4$ and $1$. Where does zone $2$ end?',
      choices: [
        { text: 'At square $6$', why: 'The reaches are $1 + 2 = 3$, $2 + 4 = 6$ and $3 + 1 = 4$. The largest is 6.', right: true },
        { text: 'At square $4$', why: 'That is the reach of square 3 only.' },
        { text: 'At square $7$', why: 'You add the number to the square it stands on: $2 + 4 = 6$.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'One walk over the squares.',
    space: '$O(1)$',
    spaceExplain: 'Two borders and a count.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/jump-game-ii',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/greedy/jump-game-ii-minimum-jumps'
  }
};
