import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'selection-sort',
  topic: 'sorting',
  title: 'Selection Sort',
  summary: 'Find the smallest item that is not yet in place, and swap it into the next spot from the front.',
  defaultNumbers: [29, 10, 14, 37, 14, 8],
  makeInput() {
    const nums = Array.from({ length: 6 }, () => 2 + Math.floor(Math.random() * 48));
    if (Math.random() < 0.5) nums[3] = nums[1];
    if (nums.every((v, i) => i === 0 || nums[i - 1] <= v)) {
      const t = nums[0]; nums[0] = nums[5]; nums[5] = t;
      if (nums[0] === nums[5]) nums[0] = Math.min(49, nums[0] + 7);
    }
    return nums;
  },
  expected(input) {
    return [...input].sort((a, b) => a - b);
  },
  art: {
    // Shows: many light scans across the row, ending in a single swap to the front
    why:
      box(18, 62, 30, 34, 'sage') +
      box(56, 62, 30, 34) +
      box(94, 62, 30, 34) +
      box(132, 62, 30, 34, 'clay') +
      box(170, 62, 30, 34) +
      L('M33 98Q71 116 109 98T185 98', 'stroke-dasharray="3 3"') +
      dot(71, 104, 'blue', 3) +
      dot(109, 98, 'blue', 3) +
      dot(147, 104, 'blue', 3) +
      L('M147 60C147 18 33 18 33 60') +
      L('M28 53L33 60L39 53') +
      travel('M147 60C147 18 33 18 33 60', 'clay') +
      label(90, 22, '1 swap') +
      label(110, 122, 'many scans'),
    // Shows: heavy warehouse crates with tiny readable tags; scanning tags is light, lifting one crate is heavy
    story:
      L('M12 106H208') +
      box(20, 68, 36, 36, 'sage') +
      box(68, 68, 36, 36) +
      box(116, 68, 36, 36) +
      box(164, 54, 36, 36, 'clay') +
      box(30, 56, 16, 10, 'blue', 3) +
      box(78, 56, 16, 10, 'blue', 3) +
      box(126, 56, 16, 10, 'blue', 3) +
      box(174, 42, 16, 10, 'blue', 3) +
      L('M38 54Q86 38 134 54', 'stroke-dasharray="3 3"') +
      L('M182 40C182 14 38 14 38 48') +
      travel('M182 40C182 14 38 14 38 48', 'clay') +
      label(86, 14, 'read tags') +
      label(110, 122, 'heavy move'),
    // Shows: 1,000 items passing through repeated passes into a ? swaps counter
    guess:
      box(16, 16, 188, 22, 'blue') +
      label(110, 31, '1,000 items') +
      L('M46 38V60M110 38V60M174 38V60', 'stroke-dasharray="3 3"') +
      box(24, 60, 44, 20) +
      box(88, 60, 44, 20) +
      box(152, 60, 44, 20) +
      label(46, 74, 'pass 1') +
      label(110, 74, 'pass 2') +
      label(174, 74, '...') +
      L('M46 80L110 98M110 80V98M174 80L110 98') +
      box(66, 98, 88, 24, 'sand') +
      label(110, 114, '? swaps')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  vector<vector<int>> fixed = {{}, {1}, {2, 1}, {3, 3, 3}, {1, 2, 3, 4}, {5, 4, 3, 2, 1}, {-4, 0, -4, 9}};',
    '  for (auto a : fixed) { auto b = a; sort(b.begin(), b.end()); sortArray(a); if (a != b) return 1; }',
    '  for (int t = 0; t < 200; t++) {',
    '    vector<int> a(rand() % 35);',
    '    for (int& x : a) x = rand() % 50 - 10;',
    '    auto b = a; sort(b.begin(), b.end()); sortArray(a);',
    '    if (a != b) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Selection sort moves things very little: at most one swap for each place it fills. That helps when moving an item costs much more than looking at it.',
    uses: [
      {
        title: 'Few moves on short lists',
        detail: 'For $n$ items it makes at most $n - 1$ swaps, where $n$ is how many items there are.'
      },
      {
        title: 'Practice with a loop inside a loop',
        detail: 'One loop picks the place to fill. A second loop searches the rest for what belongs there.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'Picture heavy boxes in a warehouse, each with a small number tag. Reading tags is easy, but moving a box is hard work. So you read every tag, find the smallest, and only then move that one box into place.'
  },
  guessFirst: {
    question: 'You must put $1{,}000$ heavy boxes in order by the number on each one. Reading numbers is free, but every swap of two boxes is tiring. With selection sort, what is the most swaps you could ever have to do?',
    choices: [
      'At most $999$',
      'About $500{,}000$',
      'About $1{,}000{,}000$'
    ],
    correctIndex: 0,
    explanation: 'Each pass fills one place with one swap at most, and the last box falls into place by itself. So it is at most $999$ swaps, even though you read numbers $499{,}500$ times.'
  },
  onlyOneNote: 'Selection sort has only one real version. Even on a sorted list, each pass must look at everything left, to be sure no smaller number is hiding further along.',
  approaches: [
    {
      id: 'standard',
      name: 'Standard',
      wasteful: null,
      idea: 'Fill the array from left to right. For each slot $i$, scan everything from $i + 1$ to the end to find the smallest value, then swap it into slot $i$.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'n = length of a',
        'for i from 0 to n - 2:',
        '  minIdx = i',
        '  for j from i + 1 to n - 1:',
        '    if a[j] < a[minIdx]:',
        '      minIdx = j',
        '  if minIdx != i:',
        '    swap a[i] and a[minIdx]'
      ],
      cpp: [
        '#include <vector>',
        '#include <utility>',
        'using namespace std;',
        '',
        'void sortArray(vector<int>& a) {',
        '    int n = static_cast<int>(a.size());',
        '    for (int i = 0; i < n - 1; ++i) {',
        '        int minIdx = i;',
        '        for (int j = i + 1; j < n; ++j) {',
        '            if (a[j] < a[minIdx]) {',
        '                minIdx = j;',
        '            }',
        '        }',
        '        if (minIdx != i) {',
        '            swap(a[i], a[minIdx]);',
        '        }',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Cards lie face up in a row and you want them from smallest to largest. You may only swap two cards at a time. What is a plan that always works?',
          answer: 'Find the smallest card not yet placed and swap it into the next front spot.',
          choices: [
            { text: 'Swap the smallest card left into the next front spot', why: 'Each swap puts one card where it will stay.', right: true },
            { text: 'Swap random pairs and hope they end up in order', why: 'Nothing stops a later swap from undoing a good one.' },
            { text: 'Swap the first card with the last one, then stop', why: 'One swap cannot order a whole row.' }
          ],
          code: [
            'find the smallest unsorted item and put it in the next front slot'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (outer loop)',
          question: 'You have placed the smallest card in spot $0$. What do you do now? (Spots are numbered from $0$, and $i$ is the spot being filled.)',
          answer: 'The same job again for the next spot, using only the cards that are left.',
          choices: [
            { text: 'Repeat the job for spot $1$, using the cards from there on', why: 'Spot $0$ is finished, so only the rest needs work.', right: true },
            { text: 'Search the whole row again, including spot $0$', why: 'You would find the same smallest card and pull it out of its place.' },
            { text: 'Jump to the last spot and fill it with the next smallest', why: 'The next smallest belongs right after the first, not at the end.' }
          ],
          code: [
            'for each front slot i:',
            '  find the smallest item from i onward',
            '  put it at slot i'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What repeats inside (inner loop)',
          question: 'You are filling spot $i$. How do you find the smallest card from spot $i$ to the end?',
          answer: 'Walk a second finger $j$ along every card after spot $i$ and note the smallest one seen.',
          choices: [
            { text: 'Look at every later card and note the smallest', why: 'Only after seeing them all can you be sure.', right: true },
            { text: 'Stop at the first card smaller than the one in spot $i$', why: 'A still smaller card may come later.' },
            { text: 'Look only at the card right next to spot $i$', why: 'The smallest card could be much further along.' }
          ],
          code: [
            'for each front slot i:',
            '  for each unsorted slot j after i:',
            '    check if a[j] is smaller',
            '  put the smallest item at slot i'
          ],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'A friend takes over halfway through your search. What must you tell them about the smallest card so far?',
          answer: 'Where it is. We call that position $\\text{minIdx}$. We also need $n$, the number of items.',
          choices: [
            { text: 'Its position, called $\\text{minIdx}$', why: 'With the position you can read the value and also swap it later.', right: true },
            { text: 'Only its value', why: 'At swap time you would not know which spot to take it from.' },
            { text: 'Every card you have looked at', why: 'Cards that lost the comparison no longer matter.' }
          ],
          code: [
            'n = length of a',
            'for each front slot i:',
            '  minIdx = i',
            '  for each unsorted slot j after i:',
            '    check if a[j] is smaller than a[minIdx]',
            '  swap a[i] and a[minIdx]'
          ],
          added: [0, 2, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'Your search for spot $i$ has ended. When is a swap needed?',
          answer: 'During the search, note a card when it is smaller than the noted one. After the search, swap only if the noted card is not already in spot $i$.',
          choices: [
            { text: 'Once, after the search, if the smallest is somewhere else', why: 'If it is already in spot $i$, there is nothing to move.', right: true },
            { text: 'Every time you see a smaller card, right away', why: 'That makes extra swaps. Wait until you have seen everything.' },
            { text: 'Only when the smallest card is at the very end', why: 'It can be anywhere after spot $i$.' }
          ],
          code: [
            'n = length of a',
            'for each front slot i:',
            '  minIdx = i',
            '  for each unsorted slot j after i:',
            '    if a[j] < a[minIdx]:',
            '      minIdx = j',
            '  if minIdx != i:',
            '    swap a[i] and a[minIdx]'
          ],
          added: [4, 5, 6, 7]
        },
        {
          label: '6. The edges (start, stop, off by one)',
          question: 'With $6$ cards in spots $0$ to $5$, what is the last spot you actually need to search for?',
          answer: 'Spot $4$, which is $n - 2$. The last card is then already right. $j$ starts at $i + 1$ and ends at $n - 1$.',
          choices: [
            { text: 'Spot $4$, because the last card is then already right', why: 'Five cards in their places leave the sixth no other place.', right: true },
            { text: 'Spot $3$, because the last two are already right', why: 'The last two cards can still be the wrong way round.' },
            { text: 'Spot $5$, because every spot needs its own search', why: 'When spot $5$ is reached there is only one card left.' }
          ],
          code: [
            'n = length of a',
            'for i from 0 to n - 2:',
            '  minIdx = i',
            '  for j from i + 1 to n - 1:',
            '    if a[j] < a[minIdx]:',
            '      minIdx = j',
            '  if minIdx != i:',
            '    swap a[i] and a[minIdx]'
          ],
          added: [1, 3]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const sorted = [];
        let asks = 0;

        const snap = () => arr.map((it) => ({ ...it }));

        steps.push({
          items: snap(),
          say: `Start with ${n} numbers. We will lock in the smallest remaining value from left to right.`,
          vars: { n },
          pseudoLine: 0,
          cppLine: 5,
          active: [],
          compare: [],
          swapping: [],
          sorted: [...sorted],
          special: {}
        });

        for (let i = 0; i < n - 1; i++) {
          let minIdx = i;

          steps.push({
            items: snap(),
            say: `Pass for slot ${i}. Assume a[${i}] = ${arr[i].val} is the smallest so far.`,
            vars: { n, i, minIdx },
            pseudoLine: 2,
            cppLine: 7,
            active: [i],
            compare: [],
            swapping: [],
            sorted: [...sorted],
            special: { [minIdx]: 'min' }
          });

          for (let j = i + 1; j < n; j++) {
            const isSmaller = arr[j].val < arr[minIdx].val;

            const asked = asks++ < 3;
            const ask = asked
              ? {
                  q: `The smallest so far is ${arr[minIdx].val} at position ${minIdx}. You now read ${arr[j].val} at position ${j}. What do you do?`,
                  choices: [
                    { text: `Keep position ${minIdx} as the smallest`, why: isSmaller ? `${arr[j].val} is smaller than ${arr[minIdx].val}.` : `${arr[j].val} is not smaller than ${arr[minIdx].val}.`, right: !isSmaller },
                    { text: `Note position ${j} as the smallest`, why: isSmaller ? `${arr[j].val} is smaller than ${arr[minIdx].val}.` : `${arr[j].val} does not beat ${arr[minIdx].val}.`, right: isSmaller },
                    { text: 'Swap these two right now', why: 'Swapping waits until every later item has been looked at.' }
                  ]
                }
              : undefined;

            steps.push({
              items: snap(),
              say: asked
                ? `Compare a[${j}] (${arr[j].val}) with the smallest so far, a[${minIdx}] (${arr[minIdx].val}).`
                : isSmaller
                  ? `Compare a[${j}] (${arr[j].val}) with the smallest so far, a[${minIdx}] (${arr[minIdx].val}). ${arr[j].val} is smaller.`
                  : `Compare a[${j}] (${arr[j].val}) with the smallest so far, a[${minIdx}] (${arr[minIdx].val}). Keep position ${minIdx}.`,
              ...(ask && { ask }),
              vars: { n, i, j, minIdx },
              pseudoLine: 4,
              cppLine: 9,
              active: [i],
              compare: [j, minIdx],
              swapping: [],
              sorted: [...sorted],
              special: { [minIdx]: 'min' }
            });

            if (isSmaller) {
              minIdx = j;
              steps.push({
                items: snap(),
                say: `${arr[minIdx].val} is the new smallest, so set minIdx to ${minIdx}.`,
                vars: { n, i, j, minIdx },
                pseudoLine: 5,
                cppLine: 10,
                active: [i],
                compare: [],
                swapping: [],
                sorted: [...sorted],
                special: { [minIdx]: 'min' }
              });
            }
          }

          if (minIdx !== i) {
            const tmp = arr[i];
            arr[i] = arr[minIdx];
            arr[minIdx] = tmp;

            sorted.push(i);
            steps.push({
              items: snap(),
              say: `Swap positions ${i} and ${minIdx}. ${arr[i].val} is now in its final place at position ${i}.`,
              vars: { n, i, minIdx },
              pseudoLine: 7,
              cppLine: 14,
              active: [],
              compare: [],
              swapping: [i, minIdx],
              sorted: [...sorted],
              special: {}
            });
          } else {
            sorted.push(i);
            steps.push({
              items: snap(),
              say: `The smallest is already at position ${i}, so no swap. ${arr[i].val} stays there for good.`,
              vars: { n, i, minIdx },
              pseudoLine: 6,
              cppLine: 13,
              active: [i],
              compare: [],
              swapping: [],
              sorted: [...sorted],
              special: {}
            });
          }
        }

        if (n > 0) {
          sorted.push(n - 1);
        }

        steps.push({
          items: snap(),
          say: 'Every place is filled in order. The list is sorted.',
          vars: { n },
          pseudoLine: 1,
          cppLine: 6,
          active: [],
          compare: [],
          swapping: [],
          sorted: [...sorted],
          special: {},
          result: arr.map((it) => it.val)
        });

        return steps;
      }
    }
  ],
  slips: [
    'Comparing $a[j]$ with $a[i]$ instead of $a[\\text{minIdx}]$. Always compare with the smallest found so far.',
    'Starting $j$ at $i$, or running $i$ up to $n - 1$. Both only add useless work: an item compared with itself, or a pass with nothing left to search.',
    'Swapping inside the inner loop each time a smaller value appears. Wait until the search ends and swap once.'
  ],
  quiz: [
    {
      q: 'You run selection sort on $3, 1, 2$. How many swaps does it make?',
      choices: [
        { text: '$2$', why: 'First $3$ and $1$ swap, giving $1, 3, 2$. Then $3$ and $2$ swap.', right: true },
        { text: '$1$', why: 'After the first swap the list is $1, 3, 2$, which is still not sorted.' },
        { text: '$3$', why: 'The last place needs no swap of its own.' }
      ]
    },
    {
      q: 'The list is already $1, 2, 3, 4$. What does selection sort do?',
      choices: [
        { text: 'It still compares, but makes no swaps', why: 'It cannot know the list is sorted without looking. It makes $6$ comparisons.', right: true },
        { text: 'It stops at once without comparing anything', why: 'This version has no early stop.' },
        { text: 'It swaps each item with itself', why: 'It swaps only when the smallest item is somewhere else.' }
      ]
    },
    {
      q: 'The cards are red $2$, blue $2$, then $1$. After selection sort, which $2$ comes first?',
      choices: [
        { text: 'Blue, because the first swap throws red to the back', why: 'Swapping red $2$ with $1$ jumps it over blue $2$.', right: true },
        { text: 'It is random each time', why: 'The code does the same thing every run.' },
        { text: 'Red, because it started first', why: 'The first swap sends red $2$ to the end, past blue $2$.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^2)$',
    timeExplain: 'Even on a sorted list, every pass looks at all the items left. That is $\\frac{n(n - 1)}{2}$ comparisons, which grows with the square of the number of items $n$.',
    space: '$O(1)$',
    spaceExplain: 'It sorts inside the same list and only keeps a few numbers ($n$, $i$, $j$, $\\text{minIdx}$).'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/selection-sort',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sorting/selection-sort-algorithm'
  }
};
