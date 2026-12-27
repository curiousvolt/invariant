// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
export default {
  slug: 'trapping-rainwater',
  topic: 'stacks-queues',
  title: 'Trapping Rainwater',
  summary: '`height` describes walls that stand side by side, each one unit wide. After rain, water stays between the walls. How many units of water are held?',
  defaultInput: { height: [3, 0, 2, 1, 4, 1, 2] },
  extraInputs: [{ height: [5] }, { height: [1, 2, 3] }, { height: [4, 2, 0, 3, 2, 5] }, { height: [2, 0, 2] }],
  makeInput() {
    return { height: Array.from({ length: 7 }, () => Math.floor(Math.random() * 6)) };
  },
  expected({ height }) {
    // layer by layer: in each layer the gaps between the outermost walls are full
    let water = 0;
    for (let level = 1; level <= Math.max(0, ...height); level++) {
      const places = height.map((h, i) => (h >= level ? i : -1)).filter((i) => i >= 0);
      water += places[places.length - 1] - places[0] + 1 - places.length;
    }
    return water;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  if (trap({0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1}) != 6 || trap({4, 2, 0, 3, 2, 5}) != 9 || trap({7, 4, 0, 9}) != 10 || trap({5}) != 0 || trap({0, 0}) != 0) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<int> h(1 + rand() % 14);',
    '    for (int& x : h) x = rand() % 9;',
    '    int want = 0;',
    '    for (int level = 1; level <= 9; ++level) {',
    '      int first = -1, last = -1, walls = 0;',
    '      for (int i = 0; i < (int)h.size(); ++i) if (h[i] >= level) { if (first < 0) first = i; last = i; ++walls; }',
    '      if (walls) want += last - first + 1 - walls;',
    '    }',
    '    if (trap(h) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Do not look for ponds. Ask for a single place how high the water stands there, and the whole picture becomes simple.',
    uses: [
      { title: 'Limits from both sides', detail: 'The lower one of two walls decides. The same thought helps wherever two sides limit something.' },
      { title: 'From lists to two pointers', detail: 'It is a good example of how to save memory by thinking about what you really need to know.' }
    ]
  },
  story: {
    title: 'One place at a time',
    text: 'Stand at one place and look around. The water above you can run off to the left and to the right. The highest wall on the left holds it on one side, the highest wall on the right on the other. It rises until it flows over the lower one of these two. So the water level is the smaller one of both maxima, and what counts is the level minus the height of the ground.'
  },
  guessFirst: {
    question: 'At some place the ground is $1$ high. The highest wall on the left is $6$, on the right $4$. How much water stands there?',
    choices: ['$5$', '$3$', '$4$'],
    correctIndex: 1,
    explanation: 'It rises to $4$, the lower one of the two walls. The ground takes up $1$ of it.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'two-lists',
      name: 'Highest wall on each side, in two lists',
      wasteful: null,
      idea: 'For each place compute the highest wall up to there from the left, and the highest one from the right. The smaller one of both is the water level. Add level minus height for all places.',
      hasCallStack: false,
      pseudo: [
        'procedure trap(height):',
        '  n = length of height',
        '  left = list(height)',
        '  right = list(height)',
        '  for i from 1 to n - 1:',
        '    left[i] = max(left[i - 1], height[i])',
        '  for i from n - 2 down to 0:',
        '    right[i] = max(right[i + 1], height[i])',
        '  water = 0',
        '  for i from 0 to n - 1:',
        '    water = water + min(left[i], right[i]) - height[i]',
        '  return water'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int trap(vector<int> height) {',
        '    int n = static_cast<int>(height.size());',
        '    vector<int> left = height;',
        '    vector<int> right = height;',
        '    for (int i = 1; i < n; ++i) {',
        '        left[i] = max(left[i - 1], height[i]);',
        '    }',
        '    for (int i = n - 2; i >= 0; --i) {',
        '        right[i] = max(right[i + 1], height[i]);',
        '    }',
        '    int water = 0;',
        '    for (int i = 0; i < n; ++i) {',
        '        water += min(left[i], right[i]) - height[i];',
        '    }',
        '    return water;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How high does the water stand at one place?',
          answer: 'As high as the lower one of two walls: the highest on the left and the highest on the right.',
          choices: [
            { text: 'Up to the lower one of the two highest walls', why: 'Above that it flows off on this side.', right: true },
            { text: 'Up to the highest wall of all', why: 'The other side may be lower.' },
            { text: 'Up to the wall next to it', why: 'A higher wall further away can hold the water too.' }
          ],
          code: ['for each place find the water level, and add up the water above the ground'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What do you go through?',
          answer: 'All places, one after the other.',
          choices: [
            { text: 'All places', why: 'Each one holds a column of water of its own.', right: true },
            { text: 'All pairs of walls', why: 'Water between two pairs would be counted twice.' },
            { text: 'Only the lowest places', why: 'Water can also stand above higher ground.' }
          ],
          code: ['for i from 0 to n - 1:', '  add the water at place i'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The level at place $i$ is known. How much water is there?',
          answer: 'The level minus `height[i]`.',
          choices: [
            { text: 'Level minus `height[i]`', why: 'The ground takes up the rest.', right: true },
            { text: 'The level', why: 'The ground is not water.' },
            { text: 'Level times `height[i]`', why: 'A column is just one unit wide.' }
          ],
          code: ['for i from 0 to n - 1:', '  level = the lower one of the highest walls on both sides', '  water = water + level - height[i]'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How do you avoid searching for the highest walls again at each place?',
          answer: 'Compute them once for all places and keep them in two lists.',
          choices: [
            { text: 'Two lists, one for each side', why: 'Each is filled in a single walk.', right: true },
            { text: 'One number for the highest wall of all', why: 'Each place needs its own two values.' },
            { text: 'Sort the walls', why: 'Then their places would be lost.' }
          ],
          code: ['left[i] = highest wall from the left end up to i', 'right[i] = highest wall from the right end up to i', 'water = 0', 'for i from 0 to n - 1:', '  water = water + min(left[i], right[i]) - height[i]'],
          added: [0, 1, 2, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'How do you get `left[i]` from the value before it?',
          answer: 'It is the larger one of `left[i - 1]` and `height[i]`.',
          choices: [
            { text: '`max(left[i - 1], height[i])`', why: 'Either the old highest wall stays, or this one is higher.', right: true },
            { text: '`left[i - 1] + height[i]`', why: 'Heights are not added.' },
            { text: '`min(left[i - 1], height[i])`', why: 'You are looking for the highest one.' }
          ],
          code: ['for i from 1 to n - 1:', '  left[i] = max(left[i - 1], height[i])', 'for i from n - 2 down to 0:', '  right[i] = max(right[i + 1], height[i])', 'water = 0', 'for i from 0 to n - 1:', '  water = water + min(left[i], right[i]) - height[i]'],
          added: [0, 1, 2, 3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Can level minus height become negative?',
          answer: 'It cannot. Both lists include place $i$ itself, so the level is at least `height[i]`.',
          choices: [
            { text: 'It cannot', why: 'Each place counts for its own maxima too.', right: true },
            { text: 'It can, at a high wall', why: 'There both maxima are at least as high as the wall itself.' },
            { text: 'It can, at both ends', why: 'There one maximum is the wall itself, so the water is $0$.' }
          ],
          code: ['procedure trap(height):', '  n = length of height', '  left = list(height)', '  right = list(height)', '  for i from 1 to n - 1:', '    left[i] = max(left[i - 1], height[i])', '  for i from n - 2 down to 0:', '    right[i] = max(right[i + 1], height[i])', '  water = 0', '  for i from 0 to n - 1:', '    water = water + min(left[i], right[i]) - height[i]', '  return water'],
          added: [1, 2, 3, 11]
        }
      ],
      generateSteps({ height }) {
        const n = height.length;
        const left = [...height];
        const right = [...height];
        const steps = [];
        let asks = 0;
        const push = (o) => steps.push({ items: height.map((val, id) => ({ id, val })), trays: [{ label: 'left', items: left.map((v, i) => ({ id: `l${i}`, val: v })), active: o.active || [] }, { label: 'right', items: right.map((v, i) => ({ id: `r${i}`, val: v })), active: o.active || [] }], ...o });
        push({ say: 'Both lists start as copies of the heights.', vars: { n }, pseudoLine: [1, 2, 3], cppLine: [5, 6, 7] });
        if (n > 1) {
          for (let i = 1; i < n; i++) left[i] = Math.max(left[i - 1], height[i]);
          push({ say: 'Walk from the left. Each place notes the highest wall so far.', vars: { n }, pseudoLine: [4, 5], cppLine: [8, 9] });
          for (let i = n - 2; i >= 0; i--) right[i] = Math.max(right[i + 1], height[i]);
          push({ say: 'Do the same from the right.', vars: { n }, pseudoLine: [6, 7], cppLine: [11, 12] });
        }
        let water = 0;
        push({ say: 'Now look at each place: which side is lower?', vars: { n, water }, pseudoLine: 8, cppLine: 14 });
        for (let i = 0; i < n; i++) {
          const level = Math.min(left[i], right[i]);
          const here = level - height[i];
          if (asks < 3 && i > 0 && i < n - 1 && left[i] !== right[i]) {
            asks++;
            push({
              say: `Place ${i} has the height ${height[i]}.`,
              ask: { q: `The highest wall is ${left[i]} from the left and ${right[i]} from the right. The ground is ${height[i]} high. How much water stands here?`, choices: [
                { text: `${here}`, why: `The lower wall is ${level}, and ${level} - ${height[i]} = ${here}.`, right: true },
                ...others(here, [[Math.max(left[i], right[i]) - height[i], 'It flows over the lower side.'], [level, 'The ground takes up a part of it.'], [here + 1, 'The level is just the lower wall.'], [here + 2, 'The level is just the lower wall.']])
              ] },
              vars: { n, i, water }, pseudoLine: 9, cppLine: 15, active: [i]
            });
          }
          water += here;
          push({ say: here ? `The level is ${level}. Above the ground of ${height[i]} stand ${here}.` : `The level is ${level}, as high as the ground. No water here.`, vars: { n, i, water }, pseudoLine: [9, 10], cppLine: [15, 16], active: [i], ...(here ? { found: [i] } : {}) });
        }
        push({ say: `Together ${water} unit${water === 1 ? '' : 's'} of water.`, vars: { n, water }, pseudoLine: 11, cppLine: 18, result: water });
        return steps;
      }
    },
    {
      id: 'two-pointers',
      name: 'Two pointers, no lists',
      wasteful: 'Both lists are stored in full, but at each place only the lower one of the two maxima is needed.',
      idea: 'Go in from both ends, and remember the highest wall seen on each side. Always move on at the side whose current wall is lower. There the highest wall on this side is the one that limits the water, so you can settle this place at once.',
      hasCallStack: false,
      pseudo: [
        'procedure trap(height):',
        '  l = 0',
        '  r = length of height - 1',
        '  highL = 0',
        '  highR = 0',
        '  water = 0',
        '  while l < r:',
        '    if height[l] <= height[r]:',
        '      highL = max(highL, height[l])',
        '      water = water + highL - height[l]',
        '      l = l + 1',
        '    else:',
        '      highR = max(highR, height[r])',
        '      water = water + highR - height[r]',
        '      r = r - 1',
        '  return water'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int trap(vector<int> height) {',
        '    int l = 0;',
        '    int r = static_cast<int>(height.size()) - 1;',
        '    int highL = 0;',
        '    int highR = 0;',
        '    int water = 0;',
        '    while (l < r) {',
        '        if (height[l] <= height[r]) {',
        '            highL = max(highL, height[l]);',
        '            water += highL - height[l];',
        '            l++;',
        '        } else {',
        '            highR = max(highR, height[r]);',
        '            water += highR - height[r];',
        '            r--;',
        '        }',
        '    }',
        '    return water;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you need to know at a place to settle its water?',
          answer: 'Only the lower one of the two highest walls.',
          choices: [
            { text: 'Only the lower one of the two', why: 'For the other side it is enough to know that it is not lower.', right: true },
            { text: 'Both of them exactly', why: 'The higher one never enters the result.' },
            { text: 'The height of all walls', why: 'Then you would be back at the slow way.' }
          ],
          code: ['go in from both ends, and settle the place on the lower side'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How long do you go on?',
          answer: 'As long as the two pointers have not met.',
          choices: [
            { text: 'While $l < r$', why: 'When they meet they stand at the highest wall, and nothing stands on it.', right: true },
            { text: 'Until one pointer reaches the other end', why: 'Then places would be counted twice.' },
            { text: 'Until the water is found', why: 'You know it only when all places are settled.' }
          ],
          code: ['while l < r:', '  settle one place, and move this pointer inwards'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You settle place $l$. What do you do?',
          answer: 'Update the highest wall on the left, add the water, and move on.',
          choices: [
            { text: 'Update the highest wall, add the water, move on', why: 'If this wall is itself the highest, exactly $0$ is added.', right: true },
            { text: 'Add the water, then compare with the highest wall', why: 'At a new highest wall you would then add a negative number.' },
            { text: 'Move both pointers', why: 'The place on the other side is not settled yet.' }
          ],
          code: ['while l < r:', '  on the left side:', '    highL = max(highL, height[l])', '    water = water + highL - height[l]', '    l = l + 1', '  on the right side: the same with highR and r'],
          added: [1, 2, 3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What replaces the two lists?',
          answer: 'Two numbers: the highest wall so far on each side.',
          choices: [
            { text: '`highL` and `highR`', why: 'Each pointer only needs the maximum it has passed.', right: true },
            { text: 'Only one maximum for both', why: 'The two sides have different limits.' },
            { text: 'The places of all high walls', why: 'The heights are enough.' }
          ],
          code: ['l = 0', 'r = length of height - 1', 'highL = 0', 'highR = 0', 'water = 0', 'while l < r:', '  settle one place on the left or on the right'],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'When may you settle the left place?',
          answer: 'When `height[l] <= height[r]`.',
          choices: [
            { text: '`height[l] <= height[r]`', why: 'Then no wall passed on the left is higher than `height[r]`, so the left side limits the water.', right: true },
            { text: '`height[l] > height[r]`', why: 'Then the right side is lower and has its turn.' },
            { text: '`l <= r / 2`', why: 'The heights decide, not the middle.' }
          ],
          code: ['while l < r:', '  if height[l] <= height[r]:', '    highL = max(highL, height[l])', '    water = water + highL - height[l]', '    l = l + 1', '  else:', '    highR = max(highR, height[r])', '    water = water + highR - height[r]', '    r = r - 1'],
          added: [1, 5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'There is only one wall. What happens?',
          answer: '$l$ and $r$ are equal at once, and the result is $0$.',
          choices: [
            { text: 'The loop does not run, and the result is $0$', why: 'One wall holds no water.', right: true },
            { text: 'The wall is compared with itself', why: '$l < r$ is false from the start.' },
            { text: 'It needs an extra check', why: 'The loop covers this case.' }
          ],
          code: ['procedure trap(height):', '  l = 0', '  r = length of height - 1', '  highL = 0', '  highR = 0', '  water = 0', '  while l < r:', '    if height[l] <= height[r]:', '      highL = max(highL, height[l])', '      water = water + highL - height[l]', '      l = l + 1', '    else:', '      highR = max(highR, height[r])', '      water = water + highR - height[r]', '      r = r - 1', '  return water'],
          added: [15]
        }
      ],
      generateSteps({ height }) {
        const n = height.length;
        let [l, r, highL, highR, water, asks] = [0, n - 1, 0, 0, 0, 0];
        const steps = [];
        const settled = [];
        const push = (o) => steps.push({ items: height.map((val, id) => ({ id, val })), pointers: { l, r }, sorted: [...settled], vars: { highL, highR, water }, ...o });
        push({ say: 'The pointers start at both ends. No wall has been passed yet.', pseudoLine: [1, 2, 3, 4, 5], cppLine: [5, 6, 7, 8, 9] });
        while (l < r) {
          const onLeft = height[l] <= height[r];
          const i = onLeft ? l : r;
          const high = Math.max(onLeft ? highL : highR, height[i]);
          const here = high - height[i];
          if (asks < 3 && steps.length > 1) {
            asks++;
            push({
              say: `On the left stands ${height[l]}, on the right ${height[r]}.`,
              ask: { q: `The current walls are ${height[l]} on the left and ${height[r]} on the right. The highest walls passed so far are ${highL} and ${highR}. What happens now?`, choices: [
                { text: `The ${onLeft ? 'left' : 'right'} place is settled with ${here} water`, why: `The ${onLeft ? 'left' : 'right'} wall is ${height[l] === height[r] ? 'not higher' : 'lower'}. ${high} - ${height[i]} = ${here}.`, right: true },
                { text: `The ${onLeft ? 'right' : 'left'} place is settled`, why: `${height[l] === height[r] ? 'With equal walls the code takes the left one.' : 'That wall is the higher one, so its turn comes later.'}` },
                { text: `The ${onLeft ? 'left' : 'right'} place is settled with ${here + 1} water`, why: `The highest wall on this side is ${high}, and the ground is ${height[i]} high.` }
              ] },
              pseudoLine: [6, 7], cppLine: [10, 11], active: [l, r]
            });
          }
          water += here;
          if (onLeft) highL = high; else highR = high;
          settled.push(i);
          push({ say: here ? `${height[i]} on the ${onLeft ? 'left' : 'right'} side lies ${here} below the highest wall ${high}. Add ${here}.` : `${height[i]} is the highest wall on the ${onLeft ? 'left' : 'right'} side so far. No water stands on it.`, pseudoLine: onLeft ? [7, 8, 9, 10] : [7, 11, 12, 13, 14], cppLine: onLeft ? [11, 12, 13, 14] : [11, 15, 16, 17, 18], active: [i] });
          if (onLeft) l++; else r--;
        }
        push({ say: `The pointers have met. Together ${water} unit${water === 1 ? '' : 's'} of water.`, pseudoLine: [6, 15], cppLine: [10, 21], result: water });
        return steps;
      }
    }
  ],
  slips: [
    'Taking the higher one of the two walls as the water level.',
    'Looking only at the direct neighbours.',
    'Moving the pointer on the higher side. There the limit is not known yet.'
  ],
  quiz: [
    {
      q: 'The heights are $[2, 0, 1, 0, 3]$. How much water is held?',
      choices: [
        { text: '$5$', why: 'The level is $2$ at the three inner places: $2 + 1 + 2$.', right: true },
        { text: '$8$', why: 'The left wall is only $2$ high.' },
        { text: '$4$', why: 'Water also stands above the wall of height $1$.' }
      ]
    },
    {
      q: 'The heights only ever go up. How much water is held?',
      choices: [
        { text: '$0$', why: 'To the left of each place all walls are lower, so everything flows off.', right: true },
        { text: 'As much as the highest wall', why: 'Nothing holds the water on the left.' },
        { text: 'It depends on the steps', why: 'However large they are, the left side is open.' }
      ]
    },
    {
      q: 'You raise the highest wall of all by $10$. What happens to the water?',
      choices: [
        { text: 'It stays the same', why: 'The lower side decides, and the highest wall is never the lower side for another place.', right: true },
        { text: 'It grows by $10$', why: 'The other side does not get higher.' },
        { text: 'It becomes less', why: 'There was never water on the highest wall anyway.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each place is looked at once by the two pointers.',
    space: '$O(1)$',
    spaceExplain: 'With two pointers only a few numbers are stored. The two lists of the first way take $O(n)$.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/trapping-rainwater',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/trapping-rain-water'
  }
};
