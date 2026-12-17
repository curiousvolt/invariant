import { L, box, circ, travel, label, bars } from '../../js/art.js';

export default {
  slug: 'recursive-bubble-sort',
  topic: 'sorting',
  title: 'Recursive Bubble Sort',
  summary: 'Carry the biggest item to the end in one walk, then sort the first $n - 1$ items the same way ($n$ is how many there are).',
  defaultNumbers: [32, 14, 27, 14, 41, 19],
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
    // Shows: an outer loop turning into shrinking recursive passes n -> n-1 -> n-2
    why:
      circ(36, 56, 20, 'blue') +
      L('M52 44L56 54L46 53') +
      label(36, 60, 'loop') +
      L('M64 56H82') +
      L('M76 51L82 56L76 61') +
      box(90, 20, 114, 20) + box(182, 20, 22, 20, 'sage') + label(134, 34, 'n') +
      box(90, 48, 92, 20) + box(160, 48, 22, 20, 'sage') + label(124, 62, 'n - 1') +
      box(90, 76, 70, 20) + box(138, 76, 22, 20, 'sage') + label(114, 90, 'n - 2') +
      label(146, 116, 'shrink by 1'),
    // Shows: a countdown loop from n to 1 paired with a matching stack of tail-recursive calls
    story:
      box(16, 26, 62, 66, 'blue') +
      label(47, 54, 'for n..1') +
      label(47, 72, '1 frame') +
      L('M86 58H106M86 64H106') +
      box(114, 18, 90, 20, 'sage') + label(159, 32, 'bubble(n)') +
      box(122, 46, 82, 20, 'sand') + label(163, 60, 'bubble(n-1)') +
      box(130, 74, 74, 20, 'clay') + label(167, 88, 'bubble(n-2)') +
      label(110, 118, 'same steps, stacked calls'),
    // Shows: reversed bars feeding a growing tower of call stack frames with a ? depth bracket
    guess:
      bars([64, 52, 40, 28, 16], ['clay', 'clay', 'clay', 'clay', 'clay'], { x0: 14, baseY: 96, w: 12, gap: 4 }) +
      label(48, 114, 'reversed') +
      L('M94 64H110') +
      box(114, 18, 66, 18, 'blue') + label(147, 30, 'bubble(100)') +
      box(114, 42, 66, 18, 'blue') + label(147, 54, 'bubble(99)') +
      label(147, 74, '· · ·') +
      box(114, 82, 66, 18, 'sage') + label(147, 94, 'bubble(1)') +
      L('M186 20H194V98H186') +
      label(205, 62, '?')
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
    hook: 'Turning a loop you know into recursion (a function that calls itself) shows how one outer loop becomes a smaller call.',
    uses: [
      {
        title: 'Learning to think in smaller jobs',
        detail: 'One walk places the biggest item. What is left is the same problem, one item shorter. Trees and divide-and-conquer methods use this habit.'
      },
      {
        title: 'Stopping early on a sorted list',
        detail: 'With the swapped flag, a sorted list is finished after one walk.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'This version is for learning, not for speed. A plain loop does the same work without piling up unfinished calls. Here the call is the very last thing the function does, so some compilers can turn it back into a loop for you.'
  },
  guessFirst: {
    question: 'Picture $100$ numbers in reverse order. Each call to bubble waits for the next one to finish. How many calls are waiting or running at the deepest moment?',
    choices: [
      'About $7$',
      'Exactly $100$',
      'About $4{,}950$'
    ],
    correctIndex: 1,
    explanation: 'Every walk on a reversed list makes a swap, so bubble($100$) calls bubble($99$), and so on down to bubble($1$). That is $100$ unfinished calls at once. About $4{,}950$ is the number of comparisons.'
  },
  onlyOneNote: 'This is bubble sort with the outer loop replaced by a call on one item fewer. The early stop is built into this one version.',
  approaches: [
    {
      id: 'standard',
      name: 'Standard',
      wasteful: null,
      idea: 'Walk once over the first $n$ items, swapping wrong neighbours, so the biggest reaches position $n - 1$. If anything moved, call the same function on the first $n - 1$ items.',
      hasCallStack: true,
      vizMode: 'standard',
      pseudo: [
        'procedure bubble(a, n)',
        '  if n <= 1: return',
        '  swapped = false',
        '  for j = 0 to n - 2',
        '    if a[j] > a[j + 1]',
        '      swap a[j] and a[j + 1]',
        '      swapped = true',
        '  if not swapped: return',
        '  bubble(a, n - 1)'
      ],
      cpp: [
        '#include <vector>',
        '#include <utility>',
        'using namespace std;',
        '',
        'void bubble(vector<int>& a, int n) {',
        '  if (n <= 1) return;',
        '  bool swapped = false;',
        '  for (int j = 0; j < n - 1; j++) {',
        '    if (a[j] > a[j + 1]) {',
        '      swap(a[j], a[j + 1]);',
        '      swapped = true;',
        '    }',
        '  }',
        '  if (!swapped) return;',
        '  bubble(a, n - 1);',
        '}',
        '',
        'void sortArray(vector<int>& a) {',
        '  bubble(a, (int)a.size());',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You can write code that does just one walk of bubble sort. How can that alone sort the whole list?',
          answer: 'One walk puts the biggest item at the end. Then ask for the same thing on the part before it.',
          choices: [
            { text: 'Do one walk, then ask to sort the shorter front part', why: 'Each request is one item smaller, so it must finish.', right: true },
            { text: 'Do one walk, then ask to sort the whole list again', why: 'Without a shrinking size the calls have no clear end.' },
            { text: 'Sort the front part first, without any walk', why: 'Then the biggest item is never moved to the end.' }
          ],
          code: [
            'walk left to right, swapping any pair that is out of order',
            'the biggest item reaches the end, then repeat on the smaller front part'
          ],
          added: [0, 1]
        },
        {
          label: '2. What repeats (outer recursion)',
          question: 'The loop version shrinks an end point each time. What plays that role here?',
          answer: 'The number $n$ passed to the call: after one walk, call bubble on $n - 1$ items.',
          choices: [
            { text: 'The call passes a smaller size, $n - 1$', why: 'The size in the call is the new end of the unsorted part.', right: true },
            { text: 'A global counter that goes up', why: 'Nothing would tell the walk to stop one place earlier.' },
            { text: 'The call passes a copy of the list without its last item', why: 'Copying is not needed. A size is enough.' }
          ],
          code: [
            'procedure bubble(a, n)',
            '  do one pass over the first n items',
            '  bubble(a, n - 1)'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What repeats inside (work per call)',
          question: 'A call has size $n$. Which positions $j$ does its walk use to compare $a[j]$ with $a[j + 1]$?',
          answer: '$j$ from $0$ to $n - 2$. ($a$ is the list.)',
          choices: [
            { text: '$0$ to $n - 2$', why: 'The last pair is then positions $n - 2$ and $n - 1$.', right: true },
            { text: '$1$ to $n - 2$', why: 'The first pair would never be compared.' },
            { text: '$0$ to $n - 1$', why: 'The last step would read $a[n]$, outside this part.' }
          ],
          code: [
            'procedure bubble(a, n)',
            '  for j = 0 to n - 2',
            '    compare a[j] and a[j + 1], swap if needed',
            '  bubble(a, n - 1)'
          ],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'A walk ends. How can this call know whether the next call is needed at all?',
          answer: 'Keep a yes/no variable, swapped: false before the walk, true after any swap.',
          choices: [
            { text: 'Note whether this walk swapped anything', why: 'A walk without swaps means the part is already in order.', right: true },
            { text: 'Check whether the last item is the biggest', why: 'The items before it could still be mixed up.' },
            { text: 'Count how many calls have been made', why: 'The count says nothing about the order of the items.' }
          ],
          code: [
            'procedure bubble(a, n)',
            '  swapped = false',
            '  for j = 0 to n - 2',
            '    compare a[j] and a[j + 1], swap if needed',
            '    if a swap happened, swapped = true',
            '  bubble(a, n - 1)'
          ],
          added: [1, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'You compare two neighbours that are both $14$. When should a pair be swapped?',
          answer: 'Only when $a[j] > a[j + 1]$, so equal items keep their order.',
          choices: [
            { text: 'Only when the left is bigger', why: 'Equal items are already in order.', right: true },
            { text: 'When the left is bigger or equal', why: 'Equal items would trade places for nothing.' },
            { text: 'When the left is smaller', why: 'That sorts from largest to smallest.' }
          ],
          code: [
            'procedure bubble(a, n)',
            '  swapped = false',
            '  for j = 0 to n - 2',
            '    if a[j] > a[j + 1]',
            '      swap a[j] and a[j + 1]',
            '      swapped = true',
            '  bubble(a, n - 1)'
          ],
          added: [3, 4, 5]
        },
        {
          label: '6. The edges (base case, start, stop)',
          question: 'When should a call return without calling itself again?',
          answer: 'When $n \\le 1$, or when the walk made no swap.',
          choices: [
            { text: 'When $n \\le 1$, or a walk made no swap', why: 'Both mean there is nothing left to fix.', right: true },
            { text: 'When the first pair needs no swap', why: 'Later pairs can still be wrong.' },
            { text: 'Only when $n = 0$', why: 'One item is already sorted, so there is nothing to wait for.' }
          ],
          code: [
            'procedure bubble(a, n)',
            '  if n <= 1: return',
            '  swapped = false',
            '  for j = 0 to n - 2',
            '    if a[j] > a[j + 1]',
            '      swap a[j] and a[j + 1]',
            '      swapped = true',
            '  if not swapped: return',
            '  bubble(a, n - 1)'
          ],
          added: [1, 7]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const total = arr.length;
        const steps = [];
        const stack = [];
        const sortedSet = new Set();
        let asks = 0;

        const pushStep = (extra) => {
          steps.push({
            items: arr.map((it) => ({ ...it })),
            say: '',
            vars: {},
            pseudoLine: 0,
            cppLine: 4,
            active: [],
            compare: [],
            swapping: [],
            sorted: [...sortedSet].sort((a, b) => a - b),
            special: {},
            pivot: -1,
            range: [0, Math.max(0, total - 1)],
            split: -1,
            lifted: [],
            callStack: [...stack],
            ...extra
          });
        };

        if (total <= 1) {
          if (total === 1) sortedSet.add(0);
          pushStep({
            say: total === 0 ? 'List is empty, so it is already sorted.' : 'Only one item, so it is already sorted.',
            vars: { n: total },
            pseudoLine: 1,
            cppLine: 5,
            result: arr.map((it) => it.val)
          });
          return steps;
        }

        const bubble = (n) => {
          stack.push(`bubble(${n})`);

          if (n <= 1) {
            sortedSet.add(0);
            pushStep({
              say: 'Only one item is left in the unsorted part, so return.',
              vars: { n },
              pseudoLine: 1,
              cppLine: 5,
              range: [0, 0]
            });
            stack.pop();
            return;
          }

          let swapped = false;
          pushStep({
            say: `Start a walk over the first ${n} items (positions 0 to ${n - 1}).`,
            vars: { n, swapped },
            pseudoLine: 2,
            cppLine: 6,
            range: [0, n - 1]
          });

          for (let j = 0; j < n - 1; j++) {
            const asked = asks++ < 3;
            const x = arr[j].val;
            const y = arr[j + 1].val;
            pushStep({
              say: `Compare neighbours a[${j}] = ${arr[j].val} and a[${j + 1}] = ${arr[j + 1].val}.`,
              ...(asked && {
                ask: {
                  q: `The left one is ${x} and the right one is ${y}. What does this walk do?`,
                  choices: [
                    { text: 'Swap the two', why: x > y ? `${x} is bigger than ${y}.` : `${x} is not bigger than ${y}.`, right: x > y },
                    { text: 'Leave them and move on', why: x > y ? 'They are the wrong way round.' : 'They are already in order.', right: !(x > y) },
                    { text: 'Call bubble again right now', why: 'The next call happens only after this walk ends.' }
                  ]
                }
              }),
              vars: { n, j, swapped },
              pseudoLine: 4,
              cppLine: 8,
              compare: [j, j + 1],
              range: [0, n - 1]
            });

            if (arr[j].val > arr[j + 1].val) {
              const temp = arr[j];
              arr[j] = arr[j + 1];
              arr[j + 1] = temp;
              swapped = true;

              pushStep({
                say: `${arr[j + 1].val} > ${arr[j].val}, so swap them and set swapped = true.`,
                vars: { n, j, swapped },
                pseudoLine: 5,
                cppLine: 9,
                swapping: [j, j + 1],
                range: [0, n - 1]
              });
            }
          }

          if (!swapped) {
            for (let idx = 0; idx < total; idx++) sortedSet.add(idx);
            pushStep({
              say: 'Nothing moved in this walk, so the list is sorted. Stop early.',
              vars: { n, swapped },
              pseudoLine: 7,
              cppLine: 13,
              range: [0, n - 1]
            });
            stack.pop();
            return;
          }

          sortedSet.add(n - 1);
          pushStep({
            say: `${arr[n - 1].val} is now in its final place at position ${n - 1}. Call bubble on the first ${n - 1} items.`,
            vars: { n, swapped },
            pseudoLine: 8,
            cppLine: 14,
            active: [n - 1],
            range: [0, n - 1]
          });

          bubble(n - 1);
          stack.pop();
        };

        bubble(total);

        for (let idx = 0; idx < total; idx++) sortedSet.add(idx);
        pushStep({
          say: 'All calls have finished. The list is sorted.',
          vars: { n: total },
          pseudoLine: 0,
          cppLine: 18,
          range: [0, total - 1],
          callStack: [],
          result: arr.map((it) => it.val)
        });

        return steps;
      }
    }
  ],
  slips: [
    'Looping up to $j < n$ instead of $j < n - 1$. Then $a[j + 1]$ reads past the unsorted part.',
    'Removing both the $n \\le 1$ check and the swapped check. Then nothing stops the calls and the call stack overflows.',
    'Using $\\ge$ instead of $>$. Equal items then trade places for nothing and lose their original order.',
    'Forgetting that each waiting call takes memory. A very long list can overflow the call stack, unlike the loop version.'
  ],
  quiz: [
    {
      q: 'The list is already $1, 2, 3, 4$. How many times is bubble called in total?',
      choices: [
        { text: '$1$', why: 'The first walk makes no swap, so it returns without calling again.', right: true },
        { text: '$4$', why: 'That happens only if every walk swaps something.' },
        { text: '$0$', why: 'It must be called once to find out the list is sorted.' }
      ]
    },
    {
      q: 'The list is $3, 1, 2$. How many times is bubble called in total?',
      choices: [
        { text: '$2$', why: 'The first walk gives $1, 2, 3$ but saw swaps. The second sees none and stops.', right: true },
        { text: '$1$', why: 'The first walk swaps, so another call follows.' },
        { text: '$3$', why: 'The second walk makes no swap, so there is no third call.' }
      ]
    },
    {
      q: 'You call bubble on an empty list, so $n = 0$. What happens?',
      choices: [
        { text: 'It returns at once', why: 'The check $n \\le 1$ covers zero items.', right: true },
        { text: 'It reads $a[0]$ and crashes', why: 'It returns before touching the list.' },
        { text: 'It calls bubble with $-1$ and never ends', why: 'The first line returns when $n \\le 1$.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^2)$ worst and average, $O(n)$ best',
    timeExplain: 'Each call walks one item less than the one before, so the worst case grows with the square of $n$. A sorted list stops after one walk.',
    space: '$O(n)$ worst',
    spaceExplain: 'Swaps need no extra room, but up to $n$ unfinished calls can sit on the call stack.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/recursive-bubble-sort',
    blog: null
  }
};
