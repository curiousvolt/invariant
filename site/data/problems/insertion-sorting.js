import { L, box, travel, label, bars } from '../../js/art.js';

export default {
  slug: 'insertion-sorting',
  topic: 'sorting',
  title: 'Insertion Sort',
  summary: 'Keep the left side in order: lift the next number, move bigger ones right, and drop it into the gap.',
  defaultNumbers: [23, 9, 15, 9, 31, 6],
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
    // Shows: a hand of sorted playing cards with one lifted card sliding into its gap
    why:
      box(18, 52, 32, 54, 'sage') + label(34, 83, '3') +
      box(56, 52, 32, 54, 'sage') + label(72, 83, '7') +
      box(134, 52, 32, 54, 'sage') + label(150, 83, '11') +
      box(172, 52, 32, 54) + label(188, 83, '14') +
      box(95, 10, 32, 46, 'clay') + label(111, 37, '9') +
      L('M111 58V94', 'stroke-dasharray="3 3"') +
      L('M106 88L111 94L116 88') +
      label(111, 122, 'slide into hand'),
    // Shows: a large array split into small chunks where Insertion Sort finishes each chunk
    story:
      box(24, 14, 172, 22, 'blue') + label(110, 29, 'big array') +
      L('M60 36L42 66M110 36V66M160 36L178 66') +
      box(14, 68, 56, 26, 'sage') +
      box(82, 68, 56, 26, 'sage') +
      box(150, 68, 56, 26, 'sage') +
      L('M32 68V94M52 68V94M100 68V94M120 68V94M168 68V94M188 68V94') +
      label(110, 114, 'finish small chunks'),
    // Shows: 999 sorted items followed by one small clay item at the far right about to slide left
    guess:
      bars([20, 30, 40, 50, 60, 70, 16], ['sage', 'sage', 'sage', 'sage', 'sage', 'sage', 'clay'], { x0: 18, baseY: 102, w: 18, gap: 8 }) +
      L('M183 80C183 22 27 22 27 74', 'stroke-dasharray="4 3"') +
      L('M22 68L27 74L32 68') +
      travel('M183 80C183 22 27 22 27 74', 'clay') +
      label(105, 22, '? checks') +
      label(96, 122, '999 sorted + 1 tiny')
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
    hook: 'Many people sort playing cards in their hand this way. It does very well when the list is tiny or nearly in order already.',
    uses: [
      {
        title: 'Nearly sorted data',
        detail: 'When each item is already close to its place, it only moves a step or two, so the work stays small.'
      },
      {
        title: 'Helper inside bigger sorts',
        detail: 'Many real sorting libraries switch to insertion sort for very small pieces of the list.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'Insertion sort often does the finishing work inside bigger sorts. Python\'s built-in sort and Java\'s sort for objects are based on Timsort, which uses a form of insertion sort on short stretches. Common versions of C++\'s std::sort also use it for small pieces.'
  },
  guessFirst: {
    question: '$999$ cards are already in order, and one card smaller than all of them sits at the very end. How many times does insertion sort compare two card values to finish?',
    choices: [
      '$999$',
      '$1{,}997$',
      '$499{,}500$'
    ],
    correctIndex: 1,
    explanation: 'Each of the first $998$ cards after the first one looks at its left neighbour once and stays put. The small card then passes all $999$ cards. That is $998 + 999 = 1{,}997$.'
  },
  onlyOneNote: 'Insertion sort has one basic form: take the next item, shift the bigger items on its left one place right, and drop it into the gap.',
  approaches: [
    {
      id: 'standard',
      name: 'Standard',
      wasteful: null,
      idea: 'The first item alone is already in order. For each next item, at position $i$, save it as $\\text{key}$, move the bigger items on its left one place right, and put $\\text{key}$ in the gap.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'n = length of a',
        'for i from 1 to n - 1:',
        '  key = a[i]',
        '  j = i - 1',
        '  while j >= 0 and a[j] > key:',
        '    a[j + 1] = a[j]',
        '    j = j - 1',
        '  a[j + 1] = key'
      ],
      cpp: [
        '#include <vector>',
        '#include <utility>',
        'using namespace std;',
        '',
        'void sortArray(vector<int>& a) {',
        '    int n = static_cast<int>(a.size());',
        '    for (int i = 1; i < n; ++i) {',
        '        int key = a[i];',
        '        int j = i - 1;',
        '        while (j >= 0 && a[j] > key) {',
        '            a[j + 1] = a[j];',
        '            --j;',
        '        }',
        '        a[j + 1] = key;',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You are dealt cards one at a time and want your hand always in order. What do you do with each new card?',
          answer: 'Slide it left past the bigger cards until it sits in its right place.',
          choices: [
            { text: 'Slide it left to its right place', why: 'The hand stays in order after every card.', right: true },
            { text: 'Put it at the right end and sort the whole hand later', why: 'Then the hand is not in order while you wait.' },
            { text: 'Swap it with the biggest card', why: 'That moves the biggest card into the middle of the hand.' }
          ],
          code: [
            'take the next item and slide it left into its sorted spot'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (outer loop)',
          question: 'The first card alone is already in order. Which cards still need the slide?',
          answer: 'Every card from position $1$ to the end, one after another. We call its position $i$.',
          choices: [
            { text: 'Every card after the first, from left to right', why: 'Each one joins the ordered part in turn.', right: true },
            { text: 'Only cards smaller than the first one', why: 'A card can be bigger than the first and still be out of order.' },
            { text: 'Only the last card', why: 'The cards in the middle would stay unsorted.' }
          ],
          code: [
            'for each next item at index i:',
            '  shift larger items on the left one slot right',
            '  place the item in the open slot'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What repeats inside (inner loop)',
          question: 'Your new card is smaller than several cards in the ordered part. How do you make room?',
          answer: 'Walk left with a second position $j$, moving each bigger card one place right.',
          choices: [
            { text: 'Move only the nearest bigger card', why: 'There may be more bigger cards further left.' },
            { text: 'Shift each bigger card one place right, going leftwards', why: 'The gap moves left until it reaches the right spot.', right: true },
            { text: 'Swap the new card with the smallest card', why: 'That puts a small card far to the right and breaks the order.' }
          ],
          code: [
            'for each next item at index i:',
            '  while looking left at index j:',
            '    shift a[j] one slot right',
            '    move j one step left',
            '  place the item in the open slot'
          ],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Shifting a card right writes over position $i$, where your new card was. What must you do first?',
          answer: 'Save the card in a variable called $\\text{key}$: $\\text{key} = a[i]$. Here $a$ is the list and $n$ its length.',
          choices: [
            { text: 'Save it in a separate variable, $\\text{key}$', why: 'Then it is safe while other cards move.', right: true },
            { text: 'Nothing, the value stays there', why: 'The first shift writes over it.' },
            { text: 'Copy the whole list', why: 'One saved card is enough.' }
          ],
          code: [
            'n = length of a',
            'for each next item at index i:',
            '  key = a[i]',
            '  j = i - 1',
            '  while looking left at index j:',
            '    a[j + 1] = a[j]',
            '    j = j - 1',
            '  a[j + 1] = key'
          ],
          added: [0, 2, 3, 5, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'You hold $\\text{key} = 9$ and the card left of the gap is also $9$. When do you keep shifting?',
          answer: 'While there is a card on the left ($j \\ge 0$) and it is strictly bigger than $\\text{key}$.',
          choices: [
            { text: 'While $j \\ge 0$ and $a[j] > \\text{key}$', why: 'Equal cards stay in their original order, and you never fall off the front.', right: true },
            { text: 'While $j \\ge 0$ and $a[j] \\ge \\text{key}$', why: 'This jumps an equal card for no reason and swaps their order.' },
            { text: 'While $a[j] > \\text{key}$', why: 'If $\\text{key}$ is the smallest, $j$ becomes $-1$ and you read outside the list.' }
          ],
          code: [
            'n = length of a',
            'for each next item at index i:',
            '  key = a[i]',
            '  j = i - 1',
            '  while j >= 0 and a[j] > key:',
            '    a[j + 1] = a[j]',
            '    j = j - 1',
            '  a[j + 1] = key'
          ],
          added: [4]
        },
        {
          label: '6. The edges (start, stop, off by one)',
          question: 'The shifting stops with $j$ on a card that is not bigger than $\\text{key}$. Where does $\\text{key}$ go?',
          answer: 'Into $j + 1$, just right of that card. The outer loop starts at $i = 1$ and runs to $n - 1$.',
          choices: [
            { text: 'Back into position $i$', why: 'Position $i$ may now hold a shifted card.' },
            { text: 'Into position $j + 1$', why: 'That is the gap left by the last shift.', right: true },
            { text: 'Into position $j$', why: 'That would wipe out the card that stayed.' }
          ],
          code: [
            'n = length of a',
            'for i from 1 to n - 1:',
            '  key = a[i]',
            '  j = i - 1',
            '  while j >= 0 and a[j] > key:',
            '    a[j + 1] = a[j]',
            '    j = j - 1',
            '  a[j + 1] = key'
          ],
          added: [1]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];

        const snap = () => arr.map((it) => ({ ...it }));
        const prefixSorted = (count) => Array.from({ length: count }, (_, idx) => idx);
        let asks = 0;

        steps.push({
          items: snap(),
          say: `Start with ${n} numbers. The first one on its own counts as a sorted part.`,
          vars: { n },
          pseudoLine: 0,
          cppLine: 5,
          active: n > 0 ? [0] : [],
          compare: [],
          swapping: [],
          sorted: n > 0 ? [0] : [],
          special: {},
          lifted: []
        });

        for (let i = 1; i < n; i++) {
          const keyItem = arr[i];
          let j = i - 1;

          steps.push({
            items: snap(),
            say: `Lift a[${i}] = ${keyItem.val} and call it key. Start looking left from j = ${j}.`,
            vars: { n, i, key: keyItem.val, j },
            pseudoLine: 2,
            cppLine: 7,
            active: [i],
            compare: [],
            swapping: [],
            sorted: prefixSorted(i),
            special: { [i]: 'key' },
            lifted: [i]
          });

          while (j >= 0) {
            const shouldShift = arr[j].val > keyItem.val;

            const asked = asks++ < 3;
            const left = arr[j].val;
            const key = keyItem.val;

            steps.push({
              items: snap(),
              say: asked
                ? `Is a[${j}] (${left}) bigger than key (${key})?`
                : shouldShift
                  ? `a[${j}] (${left}) is bigger than key (${key}), so shift ${left} right.`
                  : `a[${j}] (${left}) is not bigger than key (${key}), so stop shifting.`,
              ...(asked && {
                ask: {
                  q: `You hold ${key}. The number just left of the gap is ${left}. What next?`,
                  choices: [
                    { text: `Move ${left} one place right`, why: shouldShift ? `${left} is bigger than ${key}, so it must end up after it.` : `${left} is not bigger than ${key}, so it can stay.`, right: shouldShift },
                    { text: `Drop ${key} into the gap`, why: shouldShift ? `${left} is bigger and would end up in front of ${key}.` : `${left} is not bigger, so this is the right spot.`, right: !shouldShift },
                    { text: 'Jump the gap to the front of the list', why: 'The held number may belong in the middle, so move one place at a time.' }
                  ]
                }
              }),
              vars: { n, i, key: keyItem.val, j },
              pseudoLine: 4,
              cppLine: 9,
              active: [],
              compare: [j, j + 1],
              swapping: [],
              sorted: prefixSorted(i + 1).filter((idx) => idx !== j + 1),
              special: { [j + 1]: 'key' },
              lifted: [j + 1]
            });

            if (!shouldShift) {
              break;
            }

            // Shift arr[j] right into j + 1 while keeping keyItem in the open slot j
            // so every unique item.id stays present in arr at every step.
            arr[j + 1] = arr[j];
            arr[j] = keyItem;

            steps.push({
              items: snap(),
              say: `Moved ${arr[j + 1].val} from position ${j} to ${j + 1}. The gap is now at position ${j}.`,
              vars: { n, i, key: keyItem.val, j },
              pseudoLine: 5,
              cppLine: 10,
              active: [],
              compare: [],
              swapping: [j, j + 1],
              sorted: prefixSorted(i + 1).filter((idx) => idx !== j),
              special: { [j]: 'key' },
              lifted: [j]
            });

            j -= 1;
          }

          steps.push({
            items: snap(),
            say: `Put key (${keyItem.val}) into position j + 1 = ${j + 1}. Positions 0 to ${i} are now in order.`,
            vars: { n, i, key: keyItem.val, j },
            pseudoLine: 7,
            cppLine: 13,
            active: [j + 1],
            compare: [],
            swapping: [],
            sorted: prefixSorted(i + 1),
            special: {},
            lifted: []
          });
        }

        steps.push({
          items: snap(),
          say: 'Every item has been slid into place. The list is sorted.',
          vars: { n },
          pseudoLine: 1,
          cppLine: 6,
          active: [],
          compare: [],
          swapping: [],
          sorted: prefixSorted(n),
          special: {},
          lifted: [],
          result: arr.map((it) => it.val)
        });

        return steps;
      }
    }
  ],
  slips: [
    'Testing $a[j] > \\text{key}$ before $j \\ge 0$. Check $j \\ge 0$ first so you never read $a[-1]$.',
    'Putting $\\text{key}$ at $a[j]$ instead of $a[j + 1]$ after the loop. The loop stops one place left of the gap.',
    'Using $\\ge$ instead of $>$ in $a[j] > \\text{key}$. That moves equal items past each other and changes their order.'
  ],
  quiz: [
    {
      q: 'Your hand is $3, 7, 9$ and you pick up a $5$. How many cards do you compare it with before it settles?',
      choices: [
        { text: '$3$', why: 'It passes $9$ and $7$, then compares with $3$ and stops.', right: true },
        { text: '$2$', why: 'You only know to stop after looking at the $3$ as well.' },
        { text: '$1$', why: 'After $9$ you still have to check $7$ and $3$.' }
      ]
    },
    {
      q: 'Your hand is $3, 7$ and you pick up another $7$. Where does the new one end up?',
      choices: [
        { text: 'Right of the old $7$', why: 'An equal card is not bigger, so the new one stops there.', right: true },
        { text: 'Left of the old $7$', why: 'Only strictly bigger cards are passed.' },
        { text: 'At the very front', why: 'It is bigger than $3$.' }
      ]
    },
    {
      q: 'One hand arrives as $1, 2, 3, 4, 5$ and another as $5, 4, 3, 2, 1$. How much comparing does each need?',
      choices: [
        { text: '$10$ for the first, $4$ for the second', why: 'It is the other way round.' },
        { text: '$4$ for the first, $10$ for the second', why: 'Sorted cards check one neighbour each. Reversed cards pass everyone before them.', right: true },
        { text: 'Both need the same amount', why: 'The inner loop stops early when the card is already in place.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^2)$ worst, $O(n)$ best',
    timeExplain: 'In reverse order, every item moves past all the items before it, so the work grows with the square of $n$. A sorted list needs only one check per item.',
    space: '$O(1)$',
    spaceExplain: 'It sorts inside the same list, keeping only $\\text{key}$ and the positions.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/insertion-sorting',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sorting/insertion-sort-algorithm'
  }
};
