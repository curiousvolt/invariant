const tiles = (list) => list.map((val, id) => ({ id, val }));

// One labelled row under the stage.
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'count-number-of-nice-subarrays',
  topic: 'sliding-window',
  title: 'Count number of Nice subarrays',
  summary: 'Count the pieces of a list, numbers side by side, that contain exactly $k$ odd numbers.',
  defaultInput: { nums: [2, 1, 4, 3, 2, 5, 6], k: 2 },
  extraInputs: [{ nums: [2, 4, 6], k: 1 }, { nums: [1, 1, 1], k: 1 }, { nums: [1], k: 1 }, { nums: [2, 2, 1, 2, 2], k: 1 }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 3);
    return { nums: Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 9)), k: 1 + Math.floor(Math.random() * 3) };
  },
  expected({ nums, k }) {
    let total = 0;
    for (let i = 0; i < nums.length; i++) for (let j = i; j < nums.length; j++) if (nums.slice(i, j + 1).filter((x) => x % 2).length === k) total++;
    return total;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a, int k) {',
    '    int t = 0, n = a.size();',
    '    for (int i = 0; i < n; ++i) { int odd = 0; for (int j = i; j < n; ++j) { odd += a[j] % 2; if (odd == k) ++t; } }',
    '    return t;',
    '  };',
    '  vector<pair<vector<int>, int>> fixed = {{{1, 1, 2, 1, 1}, 3}, {{2, 4, 6}, 1}, {{2, 2, 2, 1, 2, 2, 1, 2, 2, 2}, 2}, {{1}, 1}, {{1}, 2}, {{4, 8}, 3}};',
    '  for (auto& f : fixed) if (countNice(f.first, f.second) != ref(f.first, f.second)) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<int> a(1 + rand() % 25);',
    '    for (int& x : a) x = 1 + rand() % 20;',
    '    int k = 1 + rand() % 5;',
    '    if (countNice(a, k) != ref(a, k)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Even numbers around the odd ones do not change anything, but each of them gives one more place to begin or to end.',
    uses: [
      { title: 'Days with rain', detail: 'In how many stretches of days did it rain on exactly three days?' },
      { title: 'Marked pages', detail: 'In how many runs of pages are there exactly two with a picture?' }
    ]
  },
  story: {
    title: 'Odd means one, even means zero',
    text: 'The size of the numbers has no meaning here, only whether they are odd. Write $1$ for odd and $0$ for even, and the task becomes "count the pieces with the sum $k$". You may know that one already. Many tasks turn into old friends once you throw away what does not matter.'
  },
  guessFirst: {
    question: 'The list is [2, 2, 1, 2] and $k = 1$. How many pieces have exactly one odd number?',
    choices: ['$1$', '$4$', '$6$'],
    correctIndex: 2,
    explanation: 'The piece must contain the $1$. It can start at three places, before or at the $1$, and end at two. That makes $3 \\times 2 = 6$.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'tally',
      name: 'Count earlier totals',
      wasteful: null,
      idea: 'Keep the number of odd numbers seen so far. A piece that ends here has exactly $k$ of them if the count before its start was $k$ less. So remember how often each count has appeared.',
      hasCallStack: false,
      pseudo: [
        'seen = empty map',
        'seen[0] = 1',
        'odd = 0',
        'total = 0',
        'for each x in nums:',
        '  odd = odd + x % 2',
        '  if odd - k is in seen:',
        '    total = total + seen[odd - k]',
        '  seen[odd] = seen[odd] + 1',
        'return total'
      ],
      cpp: [
        '#include <vector>',
        '#include <unordered_map>',
        'using namespace std;',
        '',
        'int countNice(const vector<int>& nums, int k) {',
        '    unordered_map<int, int> seen;',
        '    seen[0] = 1;',
        '    int odd = 0;',
        '    int total = 0;',
        '    for (int x : nums) {',
        '        odd += x % 2;',
        '        if (seen.count(odd - k)) {',
        '            total += seen[odd - k];',
        '        }',
        '        seen[odd]++;',
        '    }',
        '    return total;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'There are $5$ odd numbers up to here, and $3$ up to an earlier place. How many are in between?',
          answer: '$5 - 3 = 2$. The difference of two counts belongs to the piece between them.',
          choices: [
            { text: '$2$', why: 'Everything up to the earlier place is taken away.', right: true },
            { text: '$8$', why: 'The first three would then be counted twice.' },
            { text: 'You cannot tell', why: 'The two counts are all you need.' }
          ],
          code: ['count the odd numbers from the start; compare with earlier counts'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'For each number: update the count, look back, make a note.',
          choices: [
            { text: 'Update, look back, note down', why: 'Every place is the end of some pieces.', right: true },
            { text: 'For each start, go through all ends', why: 'That is the slow way.' },
            { text: 'Count the odd numbers of each piece anew', why: 'The count from the start is enough.' }
          ],
          code: ['for each x in nums:', '  update the number of odd numbers so far', '  add the pieces that end here'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The count is now $5$ and $k$ is $2$. Which earlier places are good starts?',
          answer: 'Those where the count was $3$.',
          choices: [
            { text: 'All places where the count was $3$', why: 'From each of them to here there are exactly $2$ odd numbers.', right: true },
            { text: 'All places where the count was $2$', why: 'From there to here there are $3$.' },
            { text: 'Only the last place with the count $3$', why: 'Each of them gives a different piece.' }
          ],
          code: ['for each x in nums:', '  odd = odd + 1 if x is odd', '  add how often the count was odd - k'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What must be noted for later places?',
          answer: 'How often each count has appeared.',
          choices: [
            { text: 'For each count, how often it appeared', why: 'Even numbers let the same count appear several times.', right: true },
            { text: 'Only the largest count', why: 'Earlier counts are needed.' },
            { text: 'The positions of the odd numbers', why: 'They would do as well, but the tally is simpler.' }
          ],
          code: ['seen = empty map', 'seen[0] = 1', 'odd = 0', 'total = 0', 'for each x in nums:', '  odd = odd + x % 2', '  add how often the count was odd - k', '  seen[odd] = seen[odd] + 1'],
          added: [0, 1, 2, 3, 5, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why does the tally start with one $0$?',
          answer: 'Before the first number the count is $0$. A piece may begin right at the start.',
          choices: [
            { text: 'For pieces that begin at the first number', why: 'They have nothing before them, which is the count $0$.', right: true },
            { text: 'Because the list might be empty', why: 'Then the loop does not run and the total is $0$ anyway.' },
            { text: 'So that the total starts at $1$', why: 'The total starts at $0$.' }
          ],
          code: ['seen = empty map', 'seen[0] = 1', 'odd = 0', 'total = 0', 'for each x in nums:', '  odd = odd + x % 2', '  if odd - k is in seen:', '    total = total + seen[odd - k]', '  seen[odd] = seen[odd] + 1', 'return total'],
          added: [6, 7, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why do you look back first and note the present count afterwards?',
          answer: 'With $k \\ge 1$ the order makes no difference. But it is a good habit: a piece needs at least one number.',
          choices: [
            { text: 'So that a place is never paired with itself', why: 'That would be an empty piece. It matters when $k$ is $0$.', right: true },
            { text: 'Otherwise the count would be wrong', why: 'The count is updated before both.' },
            { text: 'The map would be too large', why: 'It has the same size in both cases.' }
          ],
          code: ['seen = empty map', 'seen[0] = 1', 'odd = 0', 'total = 0', 'for each x in nums:', '  odd = odd + x % 2', '  if odd - k is in seen:', '    total = total + seen[odd - k]', '  seen[odd] = seen[odd] + 1', 'return total'],
          added: [6, 7, 8]
        }
      ],
      generateSteps({ nums, k }) {
        const steps = [];
        const seen = new Map([[0, 1]]);
        let odd = 0;
        let total = 0;
        let asks = 0;
        const push = (i, o, hot = []) => {
          const keys = [...seen.keys()];
          steps.push({ items: tiles(nums), special: Object.fromEntries(nums.map((x, j) => [j, x % 2 ? 'odd' : 'even'])), sorted: nums.map((_, j) => j).filter((j) => j < i), trays: [tray('count: how often seen', keys.map((q) => `${q}: ${seen.get(q)}x`), hot.map((q) => keys.indexOf(q)).filter((q) => q >= 0))], vars: { k, odd, total }, ...o });
        };
        push(0, { say: `Count pieces with exactly ${k} odd ${k === 1 ? 'number' : 'numbers'}. Before the first number, the count is 0.`, pseudoLine: [0, 1, 2, 3], cppLine: [5, 6, 7, 8] });
        nums.forEach((x, i) => {
          odd += x % 2;
          push(i, { say: x % 2 ? `${x} is odd. The count is now ${odd}.` : `${x} is even. The count stays ${odd}.`, active: [i], pseudoLine: 5, cppLine: 10 });
          const add = seen.get(odd - k) || 0;
          if (asks < 3 && odd >= k) {
            asks++;
            push(i, {
              say: `The count is ${odd}. Pieces that end here need ${k}.`, active: [i], pseudoLine: [6, 7], cppLine: [11, 12],
              ask: ask(`The count is ${odd} and k is ${k}. How many good pieces end at this ${x}?`,
                [`${add}`, `The count was ${odd - k} at ${add} earlier ${add === 1 ? 'place' : 'places'}.`, true],
                [`${seen.get(odd) || 0}`, `That is how often ${odd} was seen. You need ${odd} - ${k}.`],
                [`${odd}`, 'That is the count itself, not a number of pieces.'], [`${add + 1}`, `Look up ${odd - k} in the tally.`], [`${add + 2}`, `Look up ${odd - k} in the tally.`])
            }, [odd - k]);
          }
          total += add;
          push(i, { say: add ? `The count was ${odd - k} at ${add} earlier ${add === 1 ? 'place' : 'places'}. The total is ${total}.` : `The count was never ${odd - k}. Nothing is added.`, active: [i], pseudoLine: [6, 7], cppLine: [11, 12] }, [odd - k]);
          seen.set(odd, (seen.get(odd) || 0) + 1);
          push(i + 1, { say: `Note the count ${odd}.`, pseudoLine: 8, cppLine: 14 }, [odd]);
        });
        if (!asks) push(nums.length, { say: 'The list is done.', pseudoLine: 8, cppLine: 14, ask: ask(`There are only ${odd} odd numbers in the whole list, and k is ${k}. How many good pieces are there?`, ['0', 'Even the whole list has too few odd numbers.', true], ['1', 'Not even the longest piece has enough.'], [`${nums.length}`, 'That is the length of the list.']) });
        push(nums.length, { say: `There ${total === 1 ? 'is 1 piece' : `are ${total} pieces`} with exactly ${k} odd ${k === 1 ? 'number' : 'numbers'}.`, pseudoLine: 9, cppLine: 16, result: total });
        return steps;
      }
    },
    {
      id: 'two-windows',
      name: 'At most, twice',
      wasteful: 'The tally keeps one entry for each count, although a window needs only two numbers to do the same.',
      idea: '"Exactly $k$" is hard for a window, but "at most $k$" is easy. Count the pieces with at most $k$ odd numbers and take away those with at most $k - 1$.',
      hasCallStack: false,
      pseudo: [
        'procedure atMost(nums, limit):',
        '  left = 0',
        '  odd = 0',
        '  pieces = 0',
        '  for right from 0 to length of nums - 1:',
        '    odd = odd + nums[right] % 2',
        '    while odd > limit:',
        '      odd = odd - nums[left] % 2',
        '      left = left + 1',
        '    pieces = pieces + right - left + 1',
        '  return pieces',
        'procedure countNice(nums, k):',
        '  return atMost(nums, k) - atMost(nums, k - 1)'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int atMost(const vector<int>& nums, int limit) {',
        '    int left = 0;',
        '    int odd = 0;',
        '    int pieces = 0;',
        '    for (int right = 0; right < (int)nums.size(); right++) {',
        '        odd += nums[right] % 2;',
        '        while (odd > limit) {',
        '            odd -= nums[left] % 2;',
        '            left++;',
        '        }',
        '        pieces += right - left + 1;',
        '    }',
        '    return pieces;',
        '}',
        '',
        'int countNice(const vector<int>& nums, int k) {',
        '    return atMost(nums, k) - atMost(nums, k - 1);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You know how many pieces have at most $3$ odd numbers and how many have at most $2$. What does the difference tell you?',
          answer: 'The number of pieces with exactly $3$.',
          choices: [
            { text: 'How many have exactly $3$', why: 'Everything with $2$ or fewer is taken away.', right: true },
            { text: 'How many have at least $3$', why: 'Pieces with $4$ were never counted.' },
            { text: 'Nothing useful', why: '"At most $3$" without "at most $2$" leaves just the $3$.' }
          ],
          code: ['exactly k = (at most k) - (at most k - 1)'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What does the window do in each round?',
          answer: 'It takes in a number on the right and drops numbers on the left while it has too many odd ones.',
          choices: [
            { text: 'Take in one, drop as many as needed', why: 'Afterwards it is the longest allowed piece that ends here.', right: true },
            { text: 'Take in one, drop one', why: 'Several may have to leave, or none.' },
            { text: 'Start again at the next number', why: 'The left edge only moves forward.' }
          ],
          code: ['for right from left to right:', '  take in nums[right]', '  drop on the left while there are too many odd numbers'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The window reaches from position $2$ to $5$ and is allowed. How many allowed pieces end at $5$?',
          answer: '$4$: those that start at $2, 3, 4$ or $5$.',
          choices: [
            { text: '$4$, the length of the window', why: 'Every shorter piece with the same end is allowed too.', right: true },
            { text: '$1$, the window itself', why: 'Shorter pieces do not get more odd numbers.' },
            { text: '$6$, all starts up to $5$', why: 'The starts $0$ and $1$ give too many odd numbers.' }
          ],
          code: ['for right from left to right:', '  take in nums[right]', '  drop on the left while there are too many odd numbers', '  add the length of the window'],
          added: [3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does the window have to remember?',
          answer: 'Its left end and how many odd numbers are inside.',
          choices: [
            { text: '`left` and `odd`', why: 'A tally of earlier counts is not needed.', right: true },
            { text: 'All odd numbers inside', why: 'Their number is enough.' },
            { text: 'The sum of the numbers inside', why: 'Only odd or even matters.' }
          ],
          code: ['procedure atMost(nums, limit):', '  left = 0', '  odd = 0', '  pieces = 0', '  for right from 0 to length of nums - 1:', '    odd = odd + nums[right] % 2', '  drop on the left while there are too many odd numbers', '    pieces = pieces + right - left + 1', '  return pieces'],
          added: [0, 1, 2, 3, 4, 5, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why can a window not count "exactly $k$" directly?',
          answer: 'With exactly $k$ odd numbers inside, dropping an even number on the left keeps it good. So there is no single right left end.',
          choices: [
            { text: 'Several left ends can be right for the same end', why: '"At most" has one clear border, "exactly" has two.', right: true },
            { text: 'The list is not sorted', why: 'A window does not need a sorted list here.' },
            { text: '$k$ may be too large', why: 'Then the count is simply $0$.' }
          ],
          code: ['procedure atMost(nums, limit):', '  left = 0', '  odd = 0', '  pieces = 0', '  for right from 0 to length of nums - 1:', '    odd = odd + nums[right] % 2', '    while odd > limit:', '      odd = odd - nums[left] % 2', '      left = left + 1', '    pieces = pieces + right - left + 1', '  return pieces', 'procedure countNice(nums, k):', '  return atMost(nums, k) - atMost(nums, k - 1)'],
          added: [6, 7, 8, 11, 12]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: '$k$ is $1$. What does `atMost(nums, 0)` count?',
          answer: 'The pieces made only of even numbers.',
          choices: [
            { text: 'Pieces without any odd number', why: 'An odd number pushes `left` past itself, and the window is empty for a moment.', right: true },
            { text: 'Nothing, it is always $0$', why: 'Every single even number is such a piece.' },
            { text: 'All pieces', why: 'Those with an odd number are not allowed.' }
          ],
          code: ['procedure atMost(nums, limit):', '  left = 0', '  odd = 0', '  pieces = 0', '  for right from 0 to length of nums - 1:', '    odd = odd + nums[right] % 2', '    while odd > limit:', '      odd = odd - nums[left] % 2', '      left = left + 1', '    pieces = pieces + right - left + 1', '  return pieces', 'procedure countNice(nums, k):', '  return atMost(nums, k) - atMost(nums, k - 1)'],
          added: [6, 7, 8, 12]
        }
      ],
      generateSteps({ nums, k }) {
        const steps = [];
        let asks = 0;
        let first = null;
        const run = (limit) => {
          let left = 0;
          let odd = 0;
          let pieces = 0;
          const push = (right, o) => steps.push({
            items: tiles(nums), special: Object.fromEntries(nums.map((x, j) => [j, x % 2 ? 'odd' : 'even'])), ...(right >= left ? { range: [left, right] } : {}),
            vars: { limit, odd, pieces, ...(first === null ? {} : { [`at most ${k}`]: first }) }, ...o
          });
          push(-1, { say: `Count the pieces with at most ${limit} odd ${limit === 1 ? 'number' : 'numbers'}.`, pseudoLine: [1, 2, 3], cppLine: [4, 5, 6] });
          nums.forEach((x, right) => {
            odd += x % 2;
            if (odd > limit) push(right, { say: `Take in ${x}. There are ${odd} odd numbers inside, one too many.`, active: [right], pseudoLine: 5, cppLine: 8 });
            const from = left;
            while (odd > limit) {
              odd -= nums[left] % 2;
              left++;
            }
            if (left > from) push(right, { say: `Drop ${nums.slice(from, left).join(', ')} on the left.`, pseudoLine: [6, 7, 8], cppLine: [9, 10, 11] });
            const w = right - left + 1;
            if (asks < 3 && ((first === null && right > 0 && asks < 2) || (first !== null && right > 0))) {
              asks++;
              push(right, {
                say: w ? `The window holds ${nums.slice(left, right + 1).join(', ')}.` : 'The window is empty.', active: [right], pseudoLine: 9, cppLine: 13,
                ask: ask(`The window is ${w ? nums.slice(left, right + 1).join(', ') : 'empty'}. How many pieces with at most ${limit} odd ${limit === 1 ? 'number' : 'numbers'} end at this ${x}?`,
                  [`${w}`, w ? 'One for each start inside the window.' : `${x} alone already has too many.`, true], ['1', 'Shorter pieces with the same end count too.'], [`${right + 1}`, 'Earlier starts give too many odd numbers.'], [`${w + 1}`, 'Count the numbers in the window.'], [`${w + 2}`, 'Count the numbers in the window.'])
              });
            }
            pieces += w;
            push(right, { say: `${w} ${w === 1 ? 'piece ends' : 'pieces end'} at this ${x}. Together ${pieces}.`, active: [right], pseudoLine: 9, cppLine: 13 });
          });
          push(-1, { say: `${pieces} ${pieces === 1 ? 'piece has' : 'pieces have'} at most ${limit} odd ${limit === 1 ? 'number' : 'numbers'}.`, pseudoLine: 10, cppLine: 15 });
          return pieces;
        };
        first = run(k);
        const less = run(k - 1);
        steps.push({ items: tiles(nums), special: Object.fromEntries(nums.map((x, j) => [j, x % 2 ? 'odd' : 'even'])), vars: { [`at most ${k}`]: first, [`at most ${k - 1}`]: less }, say: `${first} - ${less} = ${first - less}. That many pieces have exactly ${k}.`, pseudoLine: 12, cppLine: 19, result: first - less });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting the one $0$ in the tally. All pieces that begin at the first number are then missing.',
    'Counting only the shortest or the longest piece for each end.',
    'Trying to use a single window for "exactly $k$".'
  ],
  quiz: [
    {
      q: 'The list is [1, 1, 1] and $k = 2$. How many pieces are there?',
      choices: [
        { text: '$2$', why: 'The first two and the last two.', right: true },
        { text: '$3$', why: 'That is the number of single odd numbers.' },
        { text: '$1$', why: 'There are two pairs of neighbours.' }
      ]
    },
    {
      q: 'The list is [2, 4] and $k = 1$. What is the answer?',
      choices: [
        { text: '$0$', why: 'There is no odd number at all.', right: true },
        { text: '$3$', why: 'These pieces have zero odd numbers.' },
        { text: '$1$', why: 'At least one odd number is needed.' }
      ]
    },
    {
      q: '$20$ pieces have at most $3$ odd numbers and $14$ have at most $2$. How many have exactly $3$?',
      choices: [
        { text: '$6$', why: '20 minus 14.', right: true },
        { text: '$34$', why: 'Those with at most 2 are part of the 20.' },
        { text: '$20$', why: 'That includes pieces with fewer than 3.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Both methods go through the $n$ numbers a fixed number of times.',
    space: '$O(1)$',
    spaceExplain: 'For the windows. The tally needs $O(n)$, one entry for each count.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/count-number-of-nice-subarrays',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/count-nice-subarrays'
  }
};
