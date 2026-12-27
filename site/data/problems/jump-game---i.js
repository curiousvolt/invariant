export default {
  slug: 'jump-game---i',
  topic: 'greedy',
  title: 'Jump Game - I',
  summary: 'You stand on the first square. The number on a square says how many squares forward you may jump from it at most. Can you reach the last square?',
  defaultInput: [2, 3, 1, 0, 0, 4],
  extraInputs: [[0], [0, 1], [1, 0, 2], [2, 0, 0], [3, 2, 1, 0, 4], [5, 0, 0, 0]],
  breakIt: false,
  makeInput() {
    const n = 6 + Math.floor(Math.random() * 2);
    return Array.from({ length: n }, () => [0, 0, 1, 1, 2, 2, 3][Math.floor(Math.random() * 7)]);
  },
  expected(nums) {
    if (!nums.length) return true;
    const seen = new Set([0]);
    const todo = [0];
    while (todo.length) {
      const i = todo.pop();
      for (let j = i + 1; j <= i + nums[i] && j < nums.length; j++) {
        if (!seen.has(j)) {
          seen.add(j);
          todo.push(j);
        }
      }
    }
    return seen.has(nums.length - 1);
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    int n = a.size();',
    '    vector<int> ok(n, 0);',
    '    ok[0] = 1;',
    '    for (int i = 0; i < n; ++i) if (ok[i]) for (int j = i + 1; j <= i + a[i] && j < n; ++j) ok[j] = 1;',
    '    return ok[n - 1] == 1;',
    '  };',
    '  vector<vector<int>> fixed = {{0}, {5}, {0, 1}, {1, 0}, {2, 3, 1, 1, 4}, {3, 2, 1, 0, 4}, {2, 0, 0}, {1, 1, 0, 1}};',
    '  for (auto& a : fixed) if (canReachEnd(a) != ref(a)) return 1;',
    '  for (int t = 0; t < 500; ++t) {',
    '    vector<int> a(1 + rand() % 15);',
    '    for (int& x : a) x = rand() % (2 + t % 4);',
    '    if (canReachEnd(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You do not have to choose the jumps. It is enough to know how far you could get.',
    uses: [
      { title: 'Petrol stations on a road', detail: 'Each station gives fuel for some more kilometres. Can you get to the end of the road at all?' },
      { title: 'Relay by torches', detail: 'Each lit torch can light others up to a certain distance ahead. Does the light reach the last one?' }
    ]
  },
  story: {
    title: 'One number instead of all the paths',
    text: 'There can be a huge number of ways to jump. But if you can reach square $7$, you can also reach every square before it: just make the jump that gets you past it shorter. So all that you know about the reachable squares fits into one number, the furthest one.'
  },
  guessFirst: {
    question: 'The squares hold $[3, 2, 1, 0, 4]$. Can you reach the last one?',
    choices: [
      'You can, by jumping $3$ first',
      'You cannot, every way ends on the $0$',
      'You can, but only with single steps'
    ],
    correctIndex: 1,
    explanation: 'From the first square you get to position $3$ at most, and the others reach no further either. The square there says $0$, so you are stuck.'
  },
  onlyOneNote: 'You could try all jumps with recursion, but it visits the same squares again and again. The furthest square already contains everything that matters.',
  approaches: [
    {
      id: 'furthest-reach',
      name: 'Furthest reachable square',
      wasteful: null,
      idea: 'Walk along the squares and keep the furthest one that can be reached. If you ever stand on a square beyond it, you are stuck.',
      hasCallStack: false,
      pseudo: [
        'far = 0',
        'for i from 0 to n - 1:',
        '  if i > far:',
        '    return false',
        '  far = max(far, i + nums[i])',
        'return true'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'bool canReachEnd(const vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    int far = 0;',
        '    for (int i = 0; i < n; ++i) {',
        '        if (i > far) {',
        '            return false;',
        '        }',
        '        far = max(far, i + nums[i]);',
        '    }',
        '    return true;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You can reach square $5$ somehow. Which other squares can you reach for sure?',
          answer: 'All squares before it. A jump may be shorter than the number allows.',
          choices: [
            { text: 'All squares from $0$ to $5$', why: 'Each jump can be made shorter, so nothing in between is skipped by force.', right: true },
            { text: 'Only square $5$', why: 'The number is the longest jump, not the only one.' },
            { text: 'All squares after it', why: 'That depends on the numbers you find on the way.' }
          ],
          code: ['keep the furthest square that can be reached, and check that no gap appears'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What do you do on each square?',
          answer: 'Check that it can be reached, then see whether it takes you further.',
          choices: [
            { text: 'Check that it is reachable, then update the furthest square', why: 'A square only helps if you can stand on it.', right: true },
            { text: 'Jump as far as its number says', why: 'The longest jump may land on a $0$.' },
            { text: 'Try all its jumps one by one', why: 'The furthest one covers them all.' }
          ],
          code: ['for i from 0 to n - 1:', '  check that square i can be reached', '  see how far you get from it'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You are on square $4$, and it says $3$. How far can you get from here?',
          answer: 'To square $4 + 3 = 7$.',
          choices: [
            { text: 'To square $7$', why: 'The jump is counted from where you stand.', right: true },
            { text: 'To square $3$', why: 'The number is a distance, not a position.' },
            { text: 'To square $8$', why: 'Four plus three is seven.' }
          ],
          code: ['for i from 0 to n - 1:', '  check that square i can be reached', '  far = max(far, i + nums[i])'],
          added: [2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What is `far` before the first square has been looked at?',
          answer: '$0$. You already stand on square $0$.',
          choices: [
            { text: '$0$', why: 'The start is reachable without any jump.', right: true },
            { text: 'The number on the first square', why: 'It comes in as soon as the loop looks at that square.' },
            { text: 'The last square', why: 'That would claim the answer before checking.' }
          ],
          code: ['far = 0', 'for i from 0 to n - 1:', '  check that square i can be reached', '  far = max(far, i + nums[i])'],
          added: [0]
        },
        {
          label: '5. The decision (condition)',
          question: '`far` is $3$, and the loop has come to square $4$. What does that mean?',
          answer: 'No jump gets you to square $4$. You are stuck, so return `false`.',
          choices: [
            { text: 'You are stuck, so return `false`', why: 'Every square up to $3$ has been looked at, and none reaches further.', right: true },
            { text: 'Go on, a later square may help', why: 'You can never stand on a later square.' },
            { text: 'Set `far` to $4$', why: 'That would invent a jump that does not exist.' }
          ],
          code: ['far = 0', 'for i from 0 to n - 1:', '  if i > far:', '    return false', '  far = max(far, i + nums[i])'],
          added: [2, 3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list is $[0]$. What is the answer?',
          answer: '`true`. The first square is also the last, so no jump is needed.',
          choices: [
            { text: '`true`', why: 'You are already there.', right: true },
            { text: '`false`, because $0$ allows no jump', why: 'You do not have to jump from the last square.' },
            { text: 'It depends on the number', why: 'With one square the number plays no part.' }
          ],
          code: ['far = 0', 'for i from 0 to n - 1:', '  if i > far:', '    return false', '  far = max(far, i + nums[i])', 'return true'],
          added: [5]
        }
      ],
      generateSteps(nums) {
        const items = nums.map((val, id) => ({ id, val }));
        const n = nums.length;
        const steps = [];
        let far = 0;
        const push = (o) => steps.push({ items: items.map((it) => ({ ...it })), range: [0, Math.min(far, n - 1)], ...o });
        const done = [];
        let asks = 0;
        push({ say: 'You stand on square 0. It is the only one you can reach so far.', vars: { far }, pseudoLine: 0, cppLine: 6 });
        for (let i = 0; i < n; i++) {
          const stuck = i > far;
          if (asks < 3 && (stuck || (i > 0 && nums[i] === 0) || i === 1)) {
            asks++;
            const reach = Math.max(far, i + nums[i]);
            push({
              say: `The loop comes to square ${i}. The furthest square you can reach is ${far}.`,
              ask: {
                q: `You can reach squares up to ${far}. Square ${i} says ${nums[i]}. What happens?`,
                choices: [
                  { text: 'You are stuck', why: stuck ? `Square ${i} lies beyond ${far}.` : `Square ${i} can be reached, since ${i} is at most ${far}.`, right: stuck },
                  { text: `The furthest square is now ${i + nums[i]}`, why: stuck ? 'You cannot stand on this square, so its number is useless.' : i + nums[i] > far ? `${i} + ${nums[i]} = ${i + nums[i]} is more than ${far}.` : i + nums[i] === far ? `${i} + ${nums[i]} is ${far} again.` : `${far} was further than ${i + nums[i]}, and it stays reachable.`, right: !stuck && i + nums[i] > far },
                  { text: `Nothing changes, it stays ${far}`, why: stuck ? 'This square cannot be reached at all.' : reach > far ? `From here you get to ${reach}.` : `${i} + ${nums[i]} = ${i + nums[i]} is not more than ${far}.`, right: !stuck && i + nums[i] <= far }
                ]
              },
              vars: { i, far }, pseudoLine: 2, cppLine: 8, active: [i], sorted: [...done], pointers: { i }
            });
          }
          if (stuck) {
            push({ say: `Square ${i} is beyond ${far}, so no jump leads there. Return false.`, vars: { i, far }, pseudoLine: [2, 3], cppLine: [8, 9], active: [i], compare: [i], sorted: [...done], pointers: { i }, result: false });
            return steps;
          }
          const old = far;
          far = Math.max(far, i + nums[i]);
          done.push(i);
          push({ say: far > old ? `From square ${i} you get to ${i} + ${nums[i]} = ${i + nums[i]}. That is further than ${old}.` : `From square ${i} you get to ${i + nums[i]} at most. The furthest stays ${far}.`, vars: { i, far }, pseudoLine: 4, cppLine: 11, active: [i], compare: [i], sorted: [...done], pointers: { i } });
        }
        push({ say: 'The loop has stood on every square, the last one too. Return true.', vars: { far }, pseudoLine: 5, cppLine: 13, sorted: [...done], found: n ? [n - 1] : [], result: true });
        return steps;
      }
    }
  ],
  slips: [
    'Always making the longest jump. In $[2, 3, 0, 1, 4]$ it lands on the $0$, though the end can be reached.',
    'Treating every $0$ as a dead end. You can jump over it if `far` already lies behind it.',
    'Updating `far` before checking that the square can be reached.'
  ],
  quiz: [
    {
      q: 'The squares hold [1, 0, 5]. Can you reach the last one?',
      choices: [
        { text: 'You cannot', why: 'From square 0 you get to square 1, and its 0 leads nowhere.', right: true },
        { text: 'You can, thanks to the 5', why: 'The 5 is on the last square, which you never reach.' },
        { text: 'You can, by jumping 2', why: 'The first square allows a jump of 1.' }
      ]
    },
    {
      q: 'All numbers are at least $1$. What is the answer?',
      choices: [
        { text: 'You can always reach the end', why: 'Single steps are enough.', right: true },
        { text: 'It depends on the length', why: 'Every square lets you go at least one further.' },
        { text: 'You cannot if all are exactly $1$', why: 'Then you walk one square at a time and still arrive.' }
      ]
    },
    {
      q: 'You may stop the loop early with `true`. When?',
      choices: [
        { text: 'As soon as `far` is at least the last square', why: 'Then the end can be reached, whatever comes later.', right: true },
        { text: 'As soon as a square holds a large number', why: 'Large only helps if it takes you to the end.' },
        { text: 'When `far` stops growing', why: 'It may grow again at a later square.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'One walk over the $n$ squares, with one addition and one comparison each.',
    space: '$O(1)$',
    spaceExplain: 'A single number, `far`, is kept.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/jump-game---i',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/greedy/jump-game'
  }
};
