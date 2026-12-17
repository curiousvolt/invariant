import { L, box, travel, label, bars } from '../../js/art.js';

export default {
  slug: 'recursive-insertion-sort',
  topic: 'sorting',
  title: 'Recursive Insertion Sort',
  summary: 'Sort all items but the last by calling the same function, then slide the last one left into place.',
  defaultNumbers: [29, 12, 35, 18, 12, 24],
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
    // Shows: a trusted sorted prefix of n-1 items with the last item sliding into place
    why:
      L('M14 44H142V104H14Z', 'stroke-dasharray="4 3"') +
      bars([20, 32, 44, 56], ['sage', 'sage', 'sage', 'sage'], { x0: 24, baseY: 98, w: 20, gap: 10 }) +
      box(164, 58, 28, 40, 'clay') +
      L('M178 54C178 14 96 14 96 42') +
      L('M91 36L96 42L101 36') +
      travel('M178 54C178 14 96 14 96 42', 'clay') +
      label(78, 120, 'trusted prefix n-1') +
      label(178, 120, 'last'),
    // Shows: mathematical induction stepping stones from base 1 -> assume n-1 -> extend to n
    story:
      box(16, 76, 46, 30, 'sage') + label(39, 95, 'base 1') +
      L('M62 84Q78 60 88 64') +
      box(88, 52, 54, 30, 'sage') + label(115, 71, 'n - 1') +
      L('M142 60Q154 34 162 36') +
      box(162, 26, 46, 30, 'clay') + label(185, 45, '+1 -> n') +
      label(110, 122, 'induction step'),
    // Shows: an already-sorted list still plunging down into nested insert(n) calls with ? depth
    guess:
      bars([14, 22, 30, 38, 46], ['sage', 'sage', 'sage', 'sage', 'sage'], { x0: 14, baseY: 64, w: 12, gap: 4 }) +
      label(48, 82, 'sorted') +
      L('M96 44H112') +
      box(116, 16, 66, 18, 'blue') + label(149, 28, 'insert(100)') +
      box(116, 40, 66, 18, 'blue') + label(149, 52, 'insert(99)') +
      label(149, 72, '· · ·') +
      box(116, 80, 66, 18, 'sage') + label(149, 92, 'insert(1)') +
      L('M188 18H196V96H188') +
      label(149, 116, '? stack frames')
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
    hook: 'This is a clear example of the recursive way of thinking: trust the call to sort the smaller part, then do one small step to add the last item.',
    uses: [
      {
        title: 'Practising "trust the recursion"',
        detail: 'You do not follow every call in your head. You take it that the first $n - 1$ items come back sorted, and only place the last one. ($n$ is how many items there are.)'
      },
      {
        title: 'Nearly sorted lists',
        detail: 'When items are already close to their places, each slide ends after a step or two.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'This sort works like a proof by induction in maths. Show it is right for one item. Then show that if it is right for $n - 1$ items, one more step makes it right for $n$. Those two facts cover every size.'
  },
  guessFirst: {
    question: 'You give it $100$ numbers that are already in order. It could look lazy and lucky. How deep does the pile of unfinished calls get?',
    choices: [
      '$1$ call, then it stops',
      '$50$ calls',
      '$100$ calls'
    ],
    correctIndex: 2,
    explanation: 'insert($n$) calls insert($n - 1$) before looking at any item, so it always goes all the way down to insert($1$). That is $100$ calls. On the way back each call needs only one comparison.'
  },
  onlyOneNote: 'There is one basic pattern: sort the first $n - 1$ items by calling yourself, then slide the last one left into place.',
  approaches: [
    {
      id: 'standard',
      name: 'Standard',
      wasteful: null,
      idea: 'First sort the first $n - 1$ items, so positions $0$ to $n - 2$ are in order. Then start at $j = n - 1$ and swap that item left while its left neighbour is bigger.',
      hasCallStack: true,
      vizMode: 'standard',
      pseudo: [
        'procedure insert(a, n)',
        '  if n <= 1: return',
        '  insert(a, n - 1)',
        '  j = n - 1',
        '  while j > 0 and a[j - 1] > a[j]',
        '    swap a[j - 1] and a[j]',
        '    j = j - 1'
      ],
      cpp: [
        '#include <vector>',
        '#include <utility>',
        'using namespace std;',
        '',
        'void insert(vector<int>& a, int n) {',
        '  if (n <= 1) return;',
        '  insert(a, n - 1);',
        '  int j = n - 1;',
        '  while (j > 0 && a[j - 1] > a[j]) {',
        '    swap(a[j - 1], a[j]);',
        '    j--;',
        '  }',
        '}',
        '',
        'void sortArray(vector<int>& a) {',
        '  insert(a, (int)a.size());',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'A helper can sort any list shorter than yours, perfectly. You have $n$ cards. What is the least work left for you?',
          answer: 'Let the helper sort the first $n - 1$, then slide the last card left into place.',
          choices: [
            { text: 'Slide the last card in first, then call the helper', why: 'Sliding only works when the cards to the left are in order.' },
            { text: 'Give the helper two halves and leave them as they are', why: 'Two sorted halves side by side are not one sorted list.' },
            { text: 'Have the helper sort all but the last, then slide it in', why: 'One card into a sorted row is a small job.', right: true }
          ],
          code: [
            'first sort everything before the last item',
            'then slide the last item left until it sits in order'
          ],
          added: [0, 1]
        },
        {
          label: '2. What repeats (outer recursion)',
          question: 'Inside insert(a, n), what should happen first? ($a$ is the list.)',
          answer: 'Call insert(a, n - 1), so that positions $0$ to $n - 2$ are in order.',
          choices: [
            { text: 'Call insert on $n - 1$ items', why: 'The slide needs a sorted part to slide into.', right: true },
            { text: 'Slide the last item left', why: 'The part on its left is not sorted yet.' },
            { text: 'Call insert(a, n) again', why: 'The same size again never gets smaller, so it never ends.' }
          ],
          code: [
            'procedure insert(a, n)',
            '  insert(a, n - 1)',
            '  slide item n - 1 left into its spot'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What repeats inside (work per call)',
          question: 'The sorted part is $12, 29, 35$ and the next card is $18$. How does it get to its place?',
          answer: 'Swap it one step left while its left neighbour is bigger.',
          choices: [
            { text: 'Swap left while the left neighbour is bigger', why: 'It passes $35$ and $29$ and stops after $12$.', right: true },
            { text: 'Swap it straight with the first card', why: 'That gives $18, 29, 35, 12$, which is not in order.' },
            { text: 'Swap left until it reaches the front', why: 'It would pass the $12$, which is smaller.' }
          ],
          code: [
            'procedure insert(a, n)',
            '  insert(a, n - 1)',
            '  while the item is out of order with its left neighbour',
            '    swap it one step left'
          ],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'The card is moving left. What do you need to keep track of?',
          answer: 'Its position $j$. It starts at $n - 1$ and goes down by one after each swap.',
          choices: [
            { text: 'Its current position, $j$', why: 'Its left neighbour is then always at $j - 1$.', right: true },
            { text: 'The position it started from', why: 'It has moved since, so that no longer points at it.' },
            { text: 'The number of calls so far', why: 'That says nothing about where the card is.' }
          ],
          code: [
            'procedure insert(a, n)',
            '  insert(a, n - 1)',
            '  j = n - 1',
            '  while the item at j is out of order',
            '    swap a[j - 1] and a[j]',
            '    j = j - 1'
          ],
          added: [2, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'The card has value $12$ and its left neighbour is also $12$. When should the sliding go on?',
          answer: 'While $j > 0$ and $a[j - 1] > a[j]$. It stops on a tie.',
          choices: [
            { text: 'While $j > 0$ and $a[j - 1] \\ge a[j]$', why: 'It would pass an equal card for no reason.' },
            { text: 'While $j > 0$ and $a[j - 1] > a[j]$', why: 'It stays inside the list and keeps equal cards in order.', right: true },
            { text: 'While $j \\ge 0$ and $a[j - 1] > a[j]$', why: 'At $j = 0$ this reads $a[-1]$, outside the list.' }
          ],
          code: [
            'procedure insert(a, n)',
            '  insert(a, n - 1)',
            '  j = n - 1',
            '  while j > 0 and a[j - 1] > a[j]',
            '    swap a[j - 1] and a[j]',
            '    j = j - 1'
          ],
          added: [3]
        },
        {
          label: '6. The edges (base case, start, stop)',
          question: 'Which calls should return at once, without calling further?',
          answer: 'Those with $n \\le 1$, since no item or one item is already sorted.',
          choices: [
            { text: 'Calls with $n \\le 1$', why: 'There is nothing to sort, and this stops the chain.', right: true },
            { text: 'Calls where the last item is already in place', why: 'The items before it may still be mixed up.' },
            { text: 'Calls with $n = 2$', why: 'Two items can still be the wrong way round.' }
          ],
          code: [
            'procedure insert(a, n)',
            '  if n <= 1: return',
            '  insert(a, n - 1)',
            '  j = n - 1',
            '  while j > 0 and a[j - 1] > a[j]',
            '    swap a[j - 1] and a[j]',
            '    j = j - 1'
          ],
          added: [1]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const total = arr.length;
        const steps = [];
        const stack = [];
        let sortedPrefix = 0;
        let asks = 0;

        const prefixList = () => {
          const out = [];
          for (let k = 0; k < sortedPrefix; k++) out.push(k);
          return out;
        };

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
            sorted: prefixList(),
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
          sortedPrefix = total;
          pushStep({
            say: total === 0 ? 'List is empty, so it is already sorted.' : 'Only one item, so it is already sorted.',
            vars: { n: total },
            pseudoLine: 1,
            cppLine: 5,
            result: arr.map((it) => it.val)
          });
          return steps;
        }

        const insert = (n) => {
          stack.push(`insert(${n})`);
          const i = n - 1;

          if (n <= 1) {
            sortedPrefix = 1;
            pushStep({
              say: `Base case: position 0 (${arr[0].val}) on its own is one item, so it is sorted.`,
              vars: { n, i: 0 },
              pseudoLine: 1,
              cppLine: 5,
              active: [0],
              range: [0, 0]
            });
            stack.pop();
            return;
          }

          pushStep({
            say: `To sort positions 0 to ${i}, first call insert(${n - 1}).`,
            vars: { n, i },
            pseudoLine: 2,
            cppLine: 6,
            range: [0, i]
          });

          insert(n - 1);

          let j = i;
          pushStep({
            say: `Positions 0 to ${i - 1} are sorted. Now slide a[${j}] = ${arr[j].val} into place.`,
            vars: { n, i, j },
            pseudoLine: 3,
            cppLine: 7,
            active: [j],
            lifted: [j],
            range: [0, i]
          });

          while (j > 0) {
            const asked = asks++ < 3;
            const left = arr[j - 1].val;
            const cur = arr[j].val;
            pushStep({
              say: `Compare left neighbour a[${j - 1}] = ${left} with a[${j}] = ${cur}.`,
              ...(asked && {
                ask: {
                  q: `You are sliding ${cur} left. Its left neighbour is ${left}. What now?`,
                  choices: [
                    { text: 'Swap, so it moves one step left', why: left > cur ? `${left} is bigger than ${cur}.` : `${left} is not bigger than ${cur}.`, right: left > cur },
                    { text: 'Stop sliding, it stays here', why: left > cur ? `${left} is bigger and would be left in front of ${cur}.` : `${left} is not bigger, so the order is fine.`, right: !(left > cur) },
                    { text: 'Call insert again from here', why: 'The smaller part is already sorted. Only the slide is left.' }
                  ]
                }
              }),
              vars: { n, i, j },
              pseudoLine: 4,
              cppLine: 8,
              compare: [j - 1, j],
              lifted: [j],
              range: [0, i]
            });

            if (arr[j - 1].val > arr[j].val) {
              const temp = arr[j - 1];
              arr[j - 1] = arr[j];
              arr[j] = temp;

              pushStep({
                say: `${arr[j].val} > ${arr[j - 1].val}, so ${arr[j - 1].val} moves one step left to position ${j - 1}.`,
                vars: { n, i, j: j - 1 },
                pseudoLine: 5,
                cppLine: 9,
                swapping: [j - 1, j],
                lifted: [j - 1],
                range: [0, i]
              });
              j--;
            } else {
              pushStep({
                say: `${arr[j - 1].val} <= ${arr[j].val}, so ${arr[j].val} stops at position ${j}.`,
                vars: { n, i, j },
                pseudoLine: 4,
                cppLine: 8,
                active: [j],
                range: [0, i]
              });
              break;
            }
          }

          sortedPrefix = n;
          pushStep({
            say: `Positions 0 to ${i} are now sorted.`,
            vars: { n, i, j },
            pseudoLine: 0,
            cppLine: 12,
            active: [j],
            range: [0, i]
          });

          stack.pop();
        };

        insert(total);

        sortedPrefix = total;
        pushStep({
          say: 'Every item has been slid into place. The list is sorted.',
          vars: { n: total },
          pseudoLine: 0,
          cppLine: 15,
          range: [0, total - 1],
          callStack: [],
          result: arr.map((it) => it.val)
        });

        return steps;
      }
    }
  ],
  slips: [
    'Testing $a[j - 1] > a[j]$ before $j > 0$. When the item reaches the front, that reads position $-1$, outside the list.',
    'Putting the call insert($a, n - 1$) after the loop. The item then slides into a part that is not sorted, and the result is wrong.',
    'Using $\\ge$ instead of $>$. The item passes equal numbers and their original order changes.',
    'Forgetting that there are $n$ waiting calls. A very long list can overflow the call stack.'
  ],
  quiz: [
    {
      q: 'You call insert on $4$ items. Which call is the first to finish its work?',
      choices: [
        { text: 'insert($1$)', why: 'It is the first that returns without calling further.', right: true },
        { text: 'insert($4$)', why: 'It waits for all the smaller calls before it slides anything.' },
        { text: 'insert($2$)', why: 'It waits for insert($1$) to return.' }
      ]
    },
    {
      q: 'insert($4$) on $3, 5, 1, 2$ has its first three items back as $1, 3, 5$. How many swaps does the $2$ need?',
      choices: [
        { text: '$1$', why: 'After passing $5$, the $3$ is still bigger than $2$.' },
        { text: '$2$', why: 'It passes $5$ and $3$, then stops at $1$.', right: true },
        { text: '$3$', why: 'It does not pass the $1$.' }
      ]
    },
    {
      q: 'You call insert on an empty list, so $n = 0$. What happens?',
      choices: [
        { text: 'It returns at once', why: 'The check $n \\le 1$ covers zero items.', right: true },
        { text: 'It calls insert with $-1$, and so on', why: 'The check comes before the recursive call.' },
        { text: 'It reads $a[-1]$', why: 'It never reaches the loop.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^2)$ worst and average, $O(n)$ best',
    timeExplain: 'In reverse order every item slides all the way to the front. In a sorted list each call makes one comparison.',
    space: '$O(n)$',
    spaceExplain: 'Swaps need no extra room, but $n$ calls stay on the call stack until the smallest one returns.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/recursive-insertion-sort',
    blog: null
  }
};
