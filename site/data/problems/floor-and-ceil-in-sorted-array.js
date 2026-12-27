// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'floor-and-ceil-in-sorted-array',
  topic: 'binary-search',
  title: 'Floor and Ceil in Sorted Array',
  summary: 'You get a sorted list and a number $x$. Find its floor, the largest number that is not above $x$, and its ceil, the smallest number that is not below $x$. If one does not exist, answer $-1$ for it.',
  defaultInput: { nums: [3, 6, 9, 14, 18, 25], x: 15 },
  extraInputs: [{ nums: [5], x: 5 }, { nums: [5], x: 2 }, { nums: [5], x: 8 }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 4);
    const nums = [];
    let v = Math.floor(Math.random() * 5);
    for (let i = 0; i < n; i++) nums.push((v += 1 + Math.floor(Math.random() * 6)));
    const x = Math.random() < 0.3 ? nums[Math.floor(Math.random() * n)] : Math.floor(Math.random() * (v + 5));
    return { nums, x };
  },
  expected({ nums, x }) {
    const below = nums.filter((v) => v <= x);
    const above = nums.filter((v) => v >= x);
    return [below.length ? Math.max(...below) : -1, above.length ? Math.min(...above) : -1];
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a, int x) { vector<int> r = {-1, -1}; for (int v : a) { if (v <= x) r[0] = v; if (v >= x && r[1] == -1) r[1] = v; } return r; };',
    '  vector<pair<vector<int>, int>> fixed = {{{3, 4, 4, 7, 8, 10}, 5}, {{3, 4, 4, 7, 8, 10}, 8}, {{3, 4}, 1}, {{3, 4}, 9}, {{6}, 6}, {{2, 2, 2}, 2}};',
    '  for (auto& f : fixed) if (floorAndCeil(f.first, f.second) != ref(f.first, f.second)) return 1;',
    '  for (int t = 0; t < 500; ++t) {',
    '    vector<int> a;',
    '    int v = 0, n = 1 + rand() % 14;',
    '    for (int i = 0; i < n; ++i) a.push_back(v += rand() % 5);',
    '    int x = rand() % 60;',
    '    if (floorAndCeil(a, x) != ref(a, x)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A shelf has boards for sale in fixed lengths and yours is not among them. The next shorter and the next longer one are all you care about.',
    uses: [
      { title: 'Between two marks', detail: 'A height between two marks on a ruler has a floor and a ceil: the mark just below and the mark just above.' },
      { title: 'The last bus and the next bus', detail: 'At 14:10, the floor of the timetable is the bus you just missed and the ceil is the one you can still get.' }
    ]
  },
  story: {
    title: 'Two answers hide next to each other',
    text: 'In a sorted list the floor and the ceil of a missing number are neighbours, with $x$ in the gap between them. If $x$ itself is in the list, both are $x$. So this is one search with two notes taken along the way, not two different problems.'
  },
  guessFirst: {
    question: 'The list is [10, 20, 30] and $x$ is $20$. What are the floor and the ceil?',
    choices: ['$10$ and $30$', '$20$ and $20$', '$20$ and $30$'],
    correctIndex: 1,
    explanation: 'Both allow a number equal to $x$. The largest number not above $20$ is $20$, and the smallest not below $20$ is $20$ too.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'scan',
      name: 'One walk from the left',
      wasteful: null,
      idea: 'Walk through the list. Every number that is not above $x$ replaces the floor. The first number that is not below $x$ is the ceil.',
      hasCallStack: false,
      pseudo: [
        'floor = -1',
        'ceil = -1',
        'for each v in nums:',
        '  if v <= x:',
        '    floor = v',
        '  if v >= x and ceil == -1:',
        '    ceil = v',
        'return [floor, ceil]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> floorAndCeil(const vector<int>& nums, int x) {',
        '    int floor = -1;',
        '    int ceil = -1;',
        '    for (int v : nums) {',
        '        if (v <= x) {',
        '            floor = v;',
        '        }',
        '        if (v >= x && ceil == -1) {',
        '            ceil = v;',
        '        }',
        '    }',
        '    return {floor, ceil};',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You walk from small to large. Which of the numbers that are not above $x$ is the floor?',
          answer: 'The last one you meet, because it is the largest of them.',
          choices: [
            { text: 'The last one you meet', why: 'The list grows, so each new one is at least as large as the one before.', right: true },
            { text: 'The first one you meet', why: 'That is the smallest number in the list.' },
            { text: 'The one in the middle of them', why: 'The floor is the largest number not above $x$.' }
          ],
          code: ['walk from small to large; keep the last number not above x and the first number not below x'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What do you do with each number?',
          answer: 'Compare it with $x$, once for the floor and once for the ceil.',
          choices: [
            { text: 'Compare it with $x$ for both answers', why: 'A number equal to $x$ can be both.', right: true },
            { text: 'Compare it with the number before', why: 'The list is sorted, so you know how that ends.' },
            { text: 'Subtract it from $x$ and keep the smallest result', why: 'Not needed. The order of the list gives the nearest one.' }
          ],
          code: ['for each v in nums:', '  compare v with x'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: '$x$ is $15$ and `v` is $9$. The floor so far is $6$. What changes?',
          answer: 'The floor becomes $9$. It is not above $15$ and it is larger than $6$.',
          choices: [
            { text: 'The floor becomes $9$', why: '$9$ is closer to $15$ and still not above it.', right: true },
            { text: 'The ceil becomes $9$', why: 'The ceil must not be below $15$.' },
            { text: 'Nothing changes', why: '$9$ is a better floor than $6$.' }
          ],
          code: ['for each v in nums:', '  if v <= x: this is the best floor so far', '  if v >= x: this may be the ceil'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you write down for a floor or a ceil that has not been found?',
          answer: 'Start both with $-1$. If nothing fits, $-1$ stays, and that is what the task asks for.',
          choices: [
            { text: 'Start both with $-1$', why: 'Then no extra check is needed at the end.', right: true },
            { text: 'Start both with $x$', why: 'Then a missing floor would look like a found one.' },
            { text: 'Start both with the first number', why: 'The first number may be above $x$, and then it is no floor.' }
          ],
          code: ['floor = -1', 'ceil = -1', 'for each v in nums:', '  if v <= x:', '    floor = v', '  if v >= x: this may be the ceil'],
          added: [0, 1, 3, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'The ceil is already $18$, and now you see $25$. It is not below $15$ either. Do you take it?',
          answer: 'Leave the ceil at $18$. Only the first number that fits is the smallest one.',
          choices: [
            { text: 'Keep $18$', why: 'Later numbers are larger, so they are further away.', right: true },
            { text: 'Take $25$', why: 'The ceil is the smallest number that fits.' },
            { text: 'Set the ceil back to $-1$', why: 'You have found a ceil, and it stays.' }
          ],
          code: ['floor = -1', 'ceil = -1', 'for each v in nums:', '  if v <= x:', '    floor = v', '  if v >= x and ceil == -1:', '    ceil = v'],
          added: [5, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: '$x$ is smaller than every number in the list. What is the result?',
          answer: 'The floor stays $-1$, and the ceil is the first number.',
          choices: [
            { text: '$-1$ and the first number', why: 'Nothing is small enough for a floor, and the first number is the nearest one above.', right: true },
            { text: 'The first number, twice', why: 'A floor must not be above $x$.' },
            { text: '$-1$, twice', why: 'Every number is above $x$, so there is a ceil.' }
          ],
          code: ['floor = -1', 'ceil = -1', 'for each v in nums:', '  if v <= x:', '    floor = v', '  if v >= x and ceil == -1:', '    ceil = v', 'return [floor, ceil]'],
          added: [0, 7]
        }
      ],
      generateSteps({ nums, x }) {
        const items = nums.map((val, id) => ({ id, val }));
        const steps = [];
        let floor = -1;
        let ceil = -1;
        const push = (i, o) => steps.push({
          items: items.map((it) => ({ ...it })), active: i >= 0 && i < nums.length ? [i] : [],
          special: { ...(floor >= 0 ? { [nums.lastIndexOf(floor)]: 'floor' } : {}), ...(ceil >= 0 ? { [nums.indexOf(ceil)]: floor === ceil ? 'both' : 'ceil' } : {}) },
          vars: { x, floor, ceil }, ...o
        });
        push(-1, { say: `Find the nearest number below ${x} and the nearest one above it. ${x} itself counts for both.`, pseudoLine: [0, 1], cppLine: [4, 5] });
        let asks = 0;
        nums.forEach((v, i) => {
          if (asks < 3 && (i === 1 || (v >= x && ceil === -1) || (ceil !== -1 && asks < 2))) {
            asks++;
            const kind = v === x ? 2 : v < x ? 0 : ceil === -1 ? 1 : 3;
            push(i, {
              say: `The next number is ${v}.`, pseudoLine: 2, cppLine: 6,
              ask: ask(`x is ${x}, the floor so far is ${floor} and the ceil so far is ${ceil}. Now comes ${v}. What changes?`,
                ['Only the floor', kind === 0 ? `${v} is below ${x} and larger than every earlier number.` : v === x ? `${v} is not below ${x} either, so it is also the ceil.` : `${v} is above ${x}, so it cannot be a floor.`, kind === 0],
                ['Only the ceil', kind === 1 ? `${v} is the first number above ${x}.` : v === x ? `${v} is not above ${x} either, so it is also the floor.` : v < x ? `${v} is below ${x}, so it cannot be a ceil.` : `${ceil} is a smaller number that fits.`, kind === 1],
                kind === 2 ? ['Both', `${v} equals ${x}, so it is neither above nor below.`, true] : ['Nothing', kind === 3 ? `It is above ${x}, and the nearest number above is known already.` : `${v} is nearer to ${x} than what you have.`, kind === 3])
            });
          }
          if (v <= x) {
            floor = v;
            if (v === x && ceil === -1) {
              ceil = v;
              push(i, { say: `${v} equals ${x}. It is the floor and the ceil.`, pseudoLine: [5, 6], cppLine: [10, 11], compare: [i] });
            } else push(i, { say: `${v} is not above ${x}. It is the best floor so far.`, pseudoLine: [3, 4], cppLine: [7, 8], compare: [i] });
          } else if (ceil === -1) {
            ceil = v;
            push(i, { say: `${v} is the first number above ${x}. It is the ceil.`, pseudoLine: [5, 6], cppLine: [10, 11], compare: [i] });
          } else push(i, { say: `${v} is above ${x}, but the ceil ${ceil} is smaller. Nothing changes.`, pseudoLine: 2, cppLine: 6, compare: [i] });
        });
        push(-1, { say: `Done. ${floor === -1 ? 'There is no floor' : `The floor is ${floor}`} and ${ceil === -1 ? 'there is no ceil' : `the ceil is ${ceil}`}.`, pseudoLine: 7, cppLine: 14, found: [floor, ceil].filter((v) => v !== -1).map((v) => nums.indexOf(v)), result: [floor, ceil] });
        return steps;
      }
    },
    {
      id: 'halve',
      name: 'One binary search',
      wasteful: 'Every number is looked at, although one look at the middle rules out half of the list for both answers.',
      idea: 'Halve the list. A middle number below $x$ is the best floor so far, so go right. A middle number above $x$ is the best ceil so far, so go left. If you hit $x$, it is both.',
      hasCallStack: false,
      pseudo: [
        'floor = -1',
        'ceil = -1',
        'low = 0',
        'high = length of nums - 1',
        'while low <= high:',
        '  mid = low + (high - low) / 2',
        '  if nums[mid] == x:',
        '    return [x, x]',
        '  if nums[mid] < x:',
        '    floor = nums[mid]',
        '    low = mid + 1',
        '  else:',
        '    ceil = nums[mid]',
        '    high = mid - 1',
        'return [floor, ceil]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> floorAndCeil(const vector<int>& nums, int x) {',
        '    int floor = -1;',
        '    int ceil = -1;',
        '    int low = 0;',
        '    int high = (int)nums.size() - 1;',
        '    while (low <= high) {',
        '        int mid = low + (high - low) / 2;',
        '        if (nums[mid] == x) {',
        '            return {x, x};',
        '        }',
        '        if (nums[mid] < x) {',
        '            floor = nums[mid];',
        '            low = mid + 1;',
        '        } else {',
        '            ceil = nums[mid];',
        '            high = mid - 1;',
        '        }',
        '    }',
        '    return {floor, ceil};',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'The middle number is $9$ and $x$ is $15$. Where can a better floor be?',
          answer: 'Only to the right of $9$, because the numbers there are larger.',
          choices: [
            { text: 'To the right of the middle', why: 'Numbers on the left are smaller than $9$, so they are worse floors.', right: true },
            { text: 'To the left of the middle', why: 'They are not above $15$, but $9$ beats them all.' },
            { text: 'Nowhere, $9$ is the floor', why: 'There may be numbers between $9$ and $15$.' }
          ],
          code: ['look at the middle; note it as floor or ceil; go on in the half that can be nearer to x'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Look at the middle of what is left, take a note, and drop a half.',
          choices: [
            { text: 'Look, note, halve', why: 'Each round improves one of the two answers.', right: true },
            { text: 'One search for the floor, then a second one for the ceil', why: 'That works too, but one search finds both.' },
            { text: 'Halving first, then walking through the rest', why: 'Halving goes on until nothing is left.' }
          ],
          code: ['while numbers are left:', '  look at the middle one', '  note it as floor or ceil', '  go on in the better half'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The middle number is above $x$. What do you note, and where do you go?',
          answer: 'It is the best ceil so far. A nearer one can only be on the left.',
          choices: [
            { text: 'Note it as ceil and go left', why: 'Everything on the right is even further above $x$.', right: true },
            { text: 'Note it as ceil and go right', why: 'Those numbers are larger, so they are no better.' },
            { text: 'Note it as floor and go left', why: 'A floor must not be above $x$.' }
          ],
          code: ['while numbers are left:', '  mid = low + (high - low) / 2', '  if it is below x, note it as floor and go right', '  else note it as ceil and go left'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'A new middle number is below $x$, and you already have a floor. Do you have to compare the two?',
          answer: 'There is no need. You only went right of the old floor, so the new number is larger.',
          choices: [
            { text: 'Just replace the old floor', why: 'The search has moved to the right of it, so the new one is nearer.', right: true },
            { text: 'Compare and keep the larger one', why: 'It gives the same result, but the new one is always larger.' },
            { text: 'Keep the old one', why: 'The new one is nearer to $x$.' }
          ],
          code: ['floor = -1', 'ceil = -1', 'low = 0', 'high = length of nums - 1', 'while low <= high:', '  mid = low + (high - low) / 2', '  if it is below x, floor = nums[mid] and low = mid + 1', '  else ceil = nums[mid] and high = mid - 1'],
          added: [0, 1, 2, 3, 4, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'The middle number is exactly $x$. What now?',
          answer: 'Stop. Nothing can be nearer to $x$ than $x$ itself.',
          choices: [
            { text: 'Return $x$ for both', why: 'It is not above and not below $x$.', right: true },
            { text: 'Note it as floor and go right', why: 'You would then find a ceil that is larger than $x$.' },
            { text: 'Go on with both halves', why: 'Nothing can be nearer than an equal number.' }
          ],
          code: ['floor = -1', 'ceil = -1', 'low = 0', 'high = length of nums - 1', 'while low <= high:', '  mid = low + (high - low) / 2', '  if nums[mid] == x:', '    return [x, x]', '  if nums[mid] < x:', '    floor = nums[mid]', '    low = mid + 1', '  else:', '    ceil = nums[mid]', '    high = mid - 1'],
          added: [6, 7, 8, 9, 10, 11, 12, 13]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The search ends without a hit. Which places hold the two answers?',
          answer: 'Two neighbours: the floor is just left of the gap and the ceil is just right of it.',
          choices: [
            { text: 'Two neighbours, with $x$ between them', why: 'At the end `high` stands on the floor and `low` on the ceil.', right: true },
            { text: 'The first and the last number of the list', why: 'These are only the answers if nothing lies between.' },
            { text: 'Any two numbers', why: 'The floor and the ceil have nothing between them.' }
          ],
          code: ['floor = -1', 'ceil = -1', 'low = 0', 'high = length of nums - 1', 'while low <= high:', '  mid = low + (high - low) / 2', '  if nums[mid] == x:', '    return [x, x]', '  if nums[mid] < x:', '    floor = nums[mid]', '    low = mid + 1', '  else:', '    ceil = nums[mid]', '    high = mid - 1', 'return [floor, ceil]'],
          added: [14]
        }
      ],
      generateSteps({ nums, x }) {
        const items = nums.map((val, id) => ({ id, val }));
        const steps = [];
        let floor = -1;
        let ceil = -1;
        let low = 0;
        let high = nums.length - 1;
        const push = (o) => steps.push({
          items: items.map((it) => ({ ...it })),
          sorted: items.map((_, i) => i).filter((i) => i < low || i > high),
          ...(low <= high ? { range: [low, high], pointers: low === high ? { 'low, high': low } : { low, high } } : {}),
          special: { ...(floor >= 0 ? { [nums.lastIndexOf(floor)]: 'floor' } : {}), ...(ceil >= 0 ? { [nums.indexOf(ceil)]: 'ceil' } : {}) },
          vars: { x, floor, ceil }, ...o
        });
        push({ say: `Look for ${x}, and take notes on the way.`, pseudoLine: [0, 1, 2, 3], cppLine: [4, 5, 6, 7] });
        let asks = 0;
        while (low <= high) {
          const mid = low + Math.floor((high - low) / 2);
          const v = nums[mid];
          if (asks < 3) {
            asks++;
            push({
              say: `The middle of what is left is ${v}.`, pseudoLine: 5, cppLine: 9, compare: [mid],
              ask: ask(`The middle number is ${v} and x is ${x}. What do you do?`,
                [`Note ${v} as floor and go right`, v < x ? `It is below ${x}, and nearer ones are on the right.` : v === x ? `It equals ${x}, so it is the ceil as well.` : `It is above ${x}, so it is no floor.`, v < x],
                [`Note ${v} as ceil and go left`, v > x ? `It is above ${x}, and nearer ones are on the left.` : v === x ? `It equals ${x}, so it is the floor as well.` : `It is below ${x}, so it is no ceil.`, v > x],
                [`Return ${v} for both`, v === x ? 'Nothing can be nearer.' : `Only a number equal to ${x} is both.`, v === x])
            });
          }
          if (v === x) {
            floor = ceil = v;
            push({ say: `${v} equals ${x}. It is the floor and the ceil.`, pseudoLine: [6, 7], cppLine: [10, 11], found: [mid], special: { [mid]: 'both' }, result: [x, x] });
            return steps;
          }
          if (v < x) {
            floor = v;
            low = mid + 1;
            push({ say: `${v} is below ${x}: the best floor so far. Go on to its right.`, pseudoLine: [8, 9, 10], cppLine: [13, 14, 15], active: [mid] });
          } else {
            ceil = v;
            high = mid - 1;
            push({ say: `${v} is above ${x}: the best ceil so far. Go on to its left.`, pseudoLine: [11, 12, 13], cppLine: [16, 17, 18], active: [mid] });
          }
        }
        push({ say: `Nothing is left. ${floor === -1 ? 'There is no floor' : `The floor is ${floor}`} and ${ceil === -1 ? 'there is no ceil' : `the ceil is ${ceil}`}.`, pseudoLine: 14, cppLine: 21, found: [floor, ceil].filter((v) => v !== -1).map((v) => nums.indexOf(v)), result: [floor, ceil] });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting that a number equal to $x$ is its own floor and its own ceil.',
    'Going left after noting a floor. All numbers there are smaller, so they are further away.',
    'Returning positions when the task asks for the numbers themselves.'
  ],
  quiz: [
    {
      q: 'The list is [4, 8, 12]. What are the floor and the ceil of $3$?',
      choices: [
        { text: '$-1$ and $4$', why: 'Every number is above 3, so there is no floor.', right: true },
        { text: '$4$ and $4$', why: '4 is above 3, so it cannot be the floor.' },
        { text: '$-1$ and $-1$', why: '4 is not below 3, so there is a ceil.' }
      ]
    },
    {
      q: 'The list is [4, 8, 12]. What are the floor and the ceil of $11$?',
      choices: [
        { text: '$8$ and $12$', why: 'They are the neighbours on both sides of 11.', right: true },
        { text: '$12$ and $12$', why: '12 is nearer, but it is above 11.' },
        { text: '$4$ and $12$', why: '8 is a larger number that is not above 11.' }
      ]
    },
    {
      q: 'In the binary search you see a middle number below $x$. Why can everything to its left be dropped?',
      choices: [
        { text: 'They are all worse floors and none of them is a ceil', why: 'They are smaller than the middle number and below x.', right: true },
        { text: 'They have been looked at', why: 'You have looked at the middle number only.' },
        { text: 'They could be ceils, but better ones exist', why: 'A number below x is never a ceil.' }
      ]
    }
  ],
  cost: {
    time: '$O(\\log n)$',
    timeExplain: 'One binary search finds both. The walk from the left needs $n$ steps.',
    space: '$O(1)$',
    spaceExplain: 'Two notes and two ends.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/floor-and-ceil-in-sorted-array',
    blog: null
  }
};
