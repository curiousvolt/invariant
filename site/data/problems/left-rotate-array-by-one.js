import { L, box, dot, travel, label } from '../../js/art.js';

// A choice whose correctness depends on the data: one reason when right, one when wrong.
const pick = (text, right, yes, no) => ({ text, why: right ? yes : no, right });

// Adds a "what happens next?" step before the first few decisions of a run.
const asker = (steps, base, max = 3) => {
  let used = 0;
  return (q, choices, say, extra = {}) => {
    if (used >= max) return;
    used += 1;
    steps.push({ ...base(), say, ask: { q, choices }, pseudoLine: -1, cppLine: -1, compare: [], swapping: [], special: {}, ...extra });
  };
};

export default {
  slug: 'left-rotate-array-by-one',
  topic: 'arrays',
  title: 'Left Rotate Array by One',
  summary: 'Move every item one place to the left, in the same list, and put the old first item at the end.',
  defaultNumbers: [10, 20, 30, 40, 50],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 2);
    return Array.from({ length: n }, () => 2 + Math.floor(Math.random() * 48));
  },
  expected(input) {
    if (input.length <= 1) return [...input];
    return [...input.slice(1), input[0]];
  },
  art: {
    // Shows: 5 boxes shifting one step left while the first box arcs over to the rightmost slot
    why:
      box(16, 52, 32, 32, 'clay') +
      box(54, 52, 32, 32) +
      box(92, 52, 32, 32) +
      box(130, 52, 32, 32) +
      box(168, 52, 32, 32) +
      L('M70 46H54M108 46H92M146 46H130M184 46H168') +
      L('M32 48Q108 12 184 48', 'stroke-dasharray="4 3"') +
      travel('M32 48Q108 12 184 48', 'clay', '3.0s') +
      label(108, 108, 'shift left, wrap first to end'),
    // Shows: a circular ring of bits/slots rotating one step counter-clockwise
    story:
      L('M110 24A38 38 0 1 1 109.9 24') +
      dot(110, 24, 'sage') +
      dot(148, 62, 'blue') +
      dot(110, 100, 'blue') +
      dot(72, 62, 'clay') +
      travel('M110 24A38 38 0 1 1 109.9 24', 'sage', '4.0s') +
      label(110, 122, 'circular shift'),
    // Shows: 5 slots with backward arrows copying from right to left and a ? result
    guess:
      box(16, 50, 32, 30, 'sand') +
      box(54, 50, 32, 30, 'sand') +
      box(92, 50, 32, 30, 'sand') +
      box(130, 50, 32, 30, 'sand') +
      box(168, 50, 32, 30, 'clay') +
      L('M168 38H146M130 38H108M92 38H70M54 38H32') +
      L('M152 34L146 38L152 42') +
      label(184, 69, '50') +
      label(110, 106, 'reverse loop: i = 3 down to 0 -> ?')
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](vector<int> a) {',
    '    if (a.size() <= 1) return a;',
    '    int f = a[0];',
    '    for (size_t i = 1; i < a.size(); ++i) a[i - 1] = a[i];',
    '    a.back() = f;',
    '    return a;',
    '  };',
    '  vector<vector<int>> fixed = {{}, {9}, {1, 2}, {10, 20, 30, 40, 50}, {5, 5, 5}};',
    '  for (auto a : fixed) {',
    '    auto want = ref(a);',
    '    rotateArrayByOne(a);',
    '    if (a != want) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    vector<int> a(rand() % 35);',
    '    for (int& x : a) x = rand() % 100 - 20;',
    '    auto want = ref(a);',
    '    rotateArrayByOne(a);',
    '    if (a != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Sending the front item to the back is how things take turns.',
    uses: [
      {
        title: 'Taking turns',
        detail: 'A turn list can move the current player from the front to the back after each go.'
      },
      {
        title: 'Small histories',
        detail: 'A short list of recent readings can shift older ones left when a new one arrives.'
      }
    ]
  },
  story: {
    title: 'Wrapping around',
    text: 'Many processors have a rotate instruction, such as `ROL` on x86, that moves the bits of a number left and feeds the leftmost bit back in on the right. For lists, the C++ standard library has `std::rotate`, which does the same wrap-around for any number of places.'
  },
  guessFirst: {
    question: 'You try to shift `[10, 20, 30, 40, 50]` by doing `nums[i] = nums[i + 1]`, but starting at the right: `i = 3`, then `2`, `1`, `0`. What is the list afterwards?',
    choices: [
      '`[20, 30, 40, 50, 50]`',
      '`[50, 50, 50, 50, 50]`',
      '`[10, 10, 10, 10, 10]`'
    ],
    correctIndex: 1,
    explanation: 'First $50$ is copied into position $3$. The next step copies that new $50$ into position $2$, and so on to the front. Going left to right reads each value before it is replaced.'
  },
  onlyOneNote: 'Every item has to move, so one pass is as good as it gets. Saving the first item in one variable means no second list is needed.',
  approaches: [
    {
      id: 'shift',
      name: 'Save & shift',
      wasteful: null,
      idea: 'Set the first item aside, move each other item one place left, then put the saved item at the end.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'n = length of nums',
        'if n <= 1: return',
        'first = nums[0]',
        'for i from 1 to n - 1:',
        '  nums[i - 1] = nums[i]',
        'nums[n - 1] = first'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'void rotateArrayByOne(vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    if (n <= 1) return;',
        '    int first = nums[0];',
        '    for (int i = 1; i < n; ++i) {',
        '        nums[i - 1] = nums[i];',
        '    }',
        '    nums[n - 1] = first;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Five people sit in a row. The one at the left end gets up and everyone else slides one seat left. Where does that person sit?',
          answer: 'In the empty seat at the right end. So: save the first item, slide the rest left, put the saved item last.',
          choices: [
            { text: 'Back in the left seat', why: 'Someone else has moved into it.' },
            { text: 'In the seat at the right end', why: 'Sliding left frees exactly that seat.', right: true },
            { text: 'Nowhere, they leave the row', why: 'Rotating keeps every item. Only the order changes.' }
          ],
          code: [
            'save the first element, shift everything left by one, put the saved element at the end'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which small move happens again and again?',
          answer: 'Moving an item one place to the left, for every item after the first.',
          choices: [
            { text: 'Sliding the next item one place left', why: 'Every item after the first does the same move.', right: true },
            { text: 'Swapping the two end items', why: 'That does not shift the middle ones.' },
            { text: 'Saving the first item', why: 'That is done once, before the moves begin.' }
          ],
          code: [
            'save the first element',
            'for each remaining index i:',
            '  move nums[i] one slot left',
            'put the saved element at the end'
          ],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The item at position $i$ moves one place left. Which position receives it?',
          answer: 'Position $i - 1$, so the copy is `nums[i - 1] = nums[i]`.',
          choices: [
            { text: 'Position $i + 1$', why: 'That is a move to the right.' },
            { text: 'Position $0$', why: 'Only the item at position $1$ lands there.' },
            { text: 'Position $i - 1$', why: 'One place left means one less in the position number.', right: true }
          ],
          code: [
            'save the first element',
            'for each remaining index i:',
            '  nums[i - 1] = nums[i]',
            'put the saved element at the end'
          ],
          added: [2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'The very first copy writes `nums[1]` over `nums[0]`. What must you do before that?',
          answer: 'Keep `nums[0]` in a variable, here called `first`. Also note the length $n$.',
          choices: [
            { text: 'Save the old value of `nums[0]`', why: 'It is needed at the end and the copy would destroy it.', right: true },
            { text: 'Save the value of `nums[1]`', why: '`nums[1]` is copied to the left, so it is not lost.' },
            { text: 'Nothing, the old value stays somewhere', why: 'Writing into a slot replaces what was there.' }
          ],
          code: [
            'n = length of nums',
            'first = nums[0]',
            'for each remaining index i:',
            '  nums[i - 1] = nums[i]',
            'nums[n - 1] = first'
          ],
          added: [0, 1, 4]
        },
        {
          label: '5. The decision (loop direction)',
          question: 'Should the loop go from left to right, or from right to left?',
          answer: 'Left to right: each item is read before anything is written over it.',
          choices: [
            { text: 'Left to right, from position $1$', why: 'Each slot is read before the next step overwrites it.', right: true },
            { text: 'Either way gives the same list', why: 'The order decides whether a value is read before it is replaced.' },
            { text: 'Right to left, from the end', why: 'The last value would be copied into every slot.' }
          ],
          code: [
            'n = length of nums',
            'first = nums[0]',
            'for i from 1 to n - 1:',
            '  nums[i - 1] = nums[i]',
            'nums[n - 1] = first'
          ],
          added: [2]
        },
        {
          label: '6. The edges (empty or single item)',
          question: 'The list is empty, or has one item. What should the code do?',
          answer: 'Return at once when `n <= 1`. Nothing can change, and an empty list has no `nums[0]`.',
          choices: [
            { text: 'Return at once', why: 'Rotating nothing, or one item, changes nothing.', right: true },
            { text: 'Read `nums[0]` as usual', why: 'An empty list has no first item to read.' },
            { text: 'Add a $0$ to the end', why: 'Rotating must not add items.' }
          ],
          code: [
            'n = length of nums',
            'if n <= 1: return',
            'first = nums[0]',
            'for i from 1 to n - 1:',
            '  nums[i - 1] = nums[i]',
            'nums[n - 1] = first'
          ],
          added: [1]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const look = asker(steps, () => ({ items: snap(), active: [], sorted: [] }));

        steps.push({
          items: snap(),
          say: `Start with ${n} numbers.`,
          vars: { n },
          pseudoLine: 0,
          cppLine: 4,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        if (n <= 1) {
          steps.push({
            items: snap(),
            say: 'With at most one item, nothing moves.',
            vars: { n },
            pseudoLine: 1,
            cppLine: 5,
            active: [],
            compare: [],
            swapping: [],
            sorted: n === 1 ? [0] : [],
            special: {},
            result: arr.map((it) => it.val)
          });
          return steps;
        }

        const firstItem = arr[0];
        look(
          'You are about to move everything one place left. What comes first?',
          [
            pick(`Copy ${arr[1].val} over ${arr[0].val} straight away`, false, '', `${arr[0].val} would be gone for good.`),
            pick(`Save the first value, ${arr[0].val}, on the side`, true, 'It is about to be overwritten and is needed at the end.', ''),
            pick(`Save the last value, ${arr[n - 1].val}, on the side`, false, '', 'The last item is copied left before anything is written over it.')
          ],
          'Nothing has moved yet.',
          { vars: { n } }
        );
        steps.push({
          items: snap(),
          say: `Save ${firstItem.val} as first, before position 0 is written over.`,
          vars: { n, first: firstItem.val },
          pseudoLine: 2,
          cppLine: 6,
          active: [0],
          compare: [],
          swapping: [],
          sorted: [],
          lifted: [0],
          special: { 0: 'saved' }
        });

        for (let i = 1; i < n; i++) {
          look(
            `Where does the ${arr[i].val} at position ${i} go?`,
            [
              pick(`To position ${i - 1}`, true, 'One place to the left.', ''),
              pick(`It stays at position ${i}`, false, '', 'Every item after the first moves left.'),
              pick(`To position ${n}`, false, '', 'That is past the end of the list.')
            ],
            `Now look at position ${i}.`,
            { vars: { n, first: firstItem.val, i }, active: [i], sorted: Array.from({ length: i - 1 }, (_, k) => k), pointers: { i } }
          );
          arr[i - 1] = { id: arr[i - 1].id, val: arr[i].val };
          steps.push({
            items: snap(),
            say: `Move ${arr[i - 1].val} from position ${i} to position ${i - 1}.`,
            vars: { n, first: firstItem.val, i },
            pseudoLine: 4,
            cppLine: 8,
            active: [i - 1],
            compare: [],
            swapping: [],
            sorted: Array.from({ length: i }, (_, k) => k),
            special: {},
            pointers: { i }
          });
        }

        arr[n - 1] = { id: arr[n - 1].id, val: firstItem.val };
        const allSorted = Array.from({ length: n }, (_, k) => k);
        steps.push({
          items: snap(),
          say: `Put the saved ${firstItem.val} in the last place.`,
          vars: { n, first: firstItem.val },
          pseudoLine: 5,
          cppLine: 10,
          active: [n - 1],
          compare: [],
          swapping: [],
          sorted: allSorted,
          special: { [n - 1]: 'wrapped' },
          result: arr.map((it) => it.val)
        });

        return steps;
      }
    }
  ],
  slips: [
    'Looping from right to left, which fills the list with copies of the last item.',
    'Not saving `nums[0]` first, so the old first item is lost.',
    'Reading `nums[0]` without checking for an empty list.'
  ],
  quiz: [
    {
      q: 'What does one left rotation do to `[7]`?',
      choices: [
        {
          text: 'It becomes empty',
          why: 'Rotating never removes items.'
        },
        {
          text: 'It becomes `[7, 7]`',
          why: 'The length stays the same.'
        },
        {
          text: 'It stays `[7]`',
          why: 'The first item is also the last, so it goes back to where it was.',
          right: true
        }
      ]
    },
    {
      q: 'You forget to save the first item and only shift. What does `[1, 2, 3]` become?',
      choices: [
        {
          text: '`[2, 3, 3]`',
          why: 'The last slot keeps its old value and the $1$ is gone.',
          right: true
        },
        {
          text: '`[2, 3, 1]`',
          why: 'The $1$ was overwritten by the first copy, so it cannot come back.'
        },
        {
          text: '`[2, 3, 0]`',
          why: 'Nothing writes a $0$. The last slot is left as it was.'
        }
      ]
    },
    {
      q: 'You rotate `[4, 5, 6, 7]` left by one, four times in a row. What do you get?',
      choices: [
        {
          text: '`[7, 4, 5, 6]`',
          why: 'That is the result after three rotations.'
        },
        {
          text: '`[4, 5, 6, 7]`',
          why: 'As many rotations as there are items brings every item home.',
          right: true
        },
        {
          text: '`[5, 6, 7, 4]`',
          why: 'That is the result after one rotation.'
        }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each of the other $n - 1$ items is moved once.',
    space: '$O(1)$',
    spaceExplain: 'One spare variable, `first`, is enough however long the list is.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/left-rotate-array-by-one',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/left-rotate-array-by-one'
  }
};
