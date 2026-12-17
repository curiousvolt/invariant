import { L, box, dot, travel, label, bars } from '../../js/art.js';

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
  slug: 'largest-element',
  topic: 'arrays',
  title: 'Largest Element',
  summary: 'Find the biggest number in a list by remembering the best one seen so far as you read from left to right.',
  defaultNumbers: [12, 34, 9, 41, 18, 27],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 3);
    const allNeg = Math.random() < 0.25;
    return Array.from({ length: n }, () =>
      allNeg ? -(1 + Math.floor(Math.random() * 30)) : Math.floor(Math.random() * 55) - 10
    );
  },
  expected(input) {
    return Math.max(...input);
  },
  art: {
    // Shows: bars of different heights with one tallest sage bar crowned by a horizontal ceiling line
    why:
      bars([24, 52, 18, 68, 34, 44], ['', '', '', 'sage', '', ''], { x0: 26, baseY: 102, w: 20, gap: 8 }) +
      L('M18 34H202', 'stroke-dasharray="4 3"') +
      dot(120, 34, 'sage') +
      label(110, 22, 'running max'),
    // Shows: a 1/k shrinking step curve illustrating that new records become rarer as you scan further
    story:
      L('M24 28L56 54L88 68L120 77L152 83L184 87') +
      dot(24, 28, 'clay') +
      dot(56, 54, 'sage') +
      dot(120, 77, 'blue') +
      dot(184, 87, 'blue') +
      L('M20 96H198') +
      label(110, 114, '1/k chance of a new record'),
    // Shows: 1,000 incoming items passing a single champion slot with a ? counter for updates
    guess:
      box(20, 46, 110, 34, 'sand') +
      L('M136 63H156') +
      L('M150 58L156 63L150 68') +
      box(160, 44, 42, 38, 'sage') +
      label(75, 67, '1,000 items') +
      label(181, 67, '?') +
      label(181, 100, 'updates')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  vector<vector<int>> fixed = {{7}, {-12, -3, -25, -9}, {4, 4, 4}, {1, 2, 3, 4, 5}, {9, 2, 7, 1}};',
    '  for (auto& a : fixed) {',
    '    int want = *max_element(a.begin(), a.end());',
    '    if (largestElement(a) != want) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    int n = 1 + rand() % 35;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = rand() % 100 - 50;',
    '    int want = *max_element(a.begin(), a.end());',
    '    if (largestElement(a) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Keeping one "best so far" is a small habit that turns up wherever something has to track a peak.',
    uses: [
      {
        title: 'Scaling a chart',
        detail: 'Before drawing bars you need the biggest value, so the tallest bar fits on the screen.'
      },
      {
        title: 'Peak meters',
        detail: 'A sensor can keep the highest temperature so far in one variable, without storing old readings.'
      }
    ]
  },
  story: {
    title: 'How often does the record change?',
    text: 'If distinct numbers arrive in random order, the $k$-th one has a $1$ in $k$ chance of being bigger than all before it. Adding those chances, $1 + \\frac{1}{2} + \\frac{1}{3} + \\dots + \\frac{1}{n}$, gives the average number of records. It grows very slowly: it stays close to $\\ln n + 0.577$, where $\\ln$ is the natural logarithm.'
  },
  guessFirst: {
    question: 'You flip through $1{,}000$ shuffled cards, all with different numbers, and hold on to the biggest seen so far. Counting the first card, about how many times do you pick up a new one?',
    choices: [
      'About $7$ times',
      'About $250$ times',
      'About $500$ times'
    ],
    correctIndex: 0,
    explanation: 'The average is $1 + \\frac{1}{2} + \\dots + \\frac{1}{1000}$, which is about $7.5$. Early on records come often. Later, a new card rarely beats everything before it.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'sort',
      name: 'Sort first',
      wasteful: null,
      idea: 'Put the list in order from smallest to biggest, then read the item at the very end.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'sort nums in ascending order',
        'return nums[n - 1]'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int largestElement(vector<int> nums) {',
        '    sort(nums.begin(), nums.end());',
        '    return nums.back();',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You have number cards spread on a table and may rearrange them. How can that make the biggest one easy to find?',
          answer: 'Put them in order from smallest to biggest, then take the one at the end.',
          choices: [
            { text: 'Line them up in order and take the end one', why: 'In a sorted row the biggest card has only one place to be.', right: true },
            { text: 'Shuffle them and take whatever lands last', why: 'A shuffle gives no promise about which card ends up last.' },
            { text: 'Keep the first card you happen to touch', why: 'Nothing says the first card is bigger than the others.' }
          ],
          code: [
            'order the numbers from smallest to largest, then pick the biggest'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (the sort step)',
          question: 'Which part of this plan does all the repeated comparing and moving?',
          answer: 'The sorting. It compares and moves numbers again and again until `nums` is in order.',
          choices: [
            { text: 'Sorting, which compares and moves many numbers', why: 'Ordering the list takes many comparisons and moves, so that is where the work is.', right: true },
            { text: 'Reading the last item once the list is ready', why: 'That is a single look, done once.' },
            { text: 'Counting how many numbers there are', why: 'The list already knows its length.' }
          ],
          code: [
            'sort nums in ascending order',
            'pick the biggest value'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens after sorting',
          question: 'After sorting $[9, 2, 7]$ from small to big you get $[2, 7, 9]$. Where do you look for the biggest?',
          answer: 'At the very end. Every smaller number sits to its left.',
          choices: [
            { text: 'At the far right end of the row', why: 'Everything to the left of it is smaller or equal.', right: true },
            { text: 'In the middle of the row', why: 'The middle has bigger numbers to its right.' },
            { text: 'At the far left end of the row', why: 'Sorted from small to big, the left end holds the smallest.' }
          ],
          code: [
            'sort nums in ascending order',
            'pick the last item of nums'
          ],
          added: [1]
        },
        {
          label: '4. What must be remembered (length)',
          question: 'Your list has $n$ items, numbered from $0$. What do you need to know to point at the last one?',
          answer: 'The length $n$. The last position follows from it.',
          choices: [
            { text: 'How long the list is', why: 'With the length $n$ you can jump straight to the end.', right: true },
            { text: 'Every value you sorted', why: 'To find the last slot you only need to know how long the row is.' },
            { text: 'The value of the first item', why: 'The first value does not say where the row ends.' }
          ],
          code: [
            'sort nums in ascending order',
            'pick the item at the last index using n'
          ],
          added: [1]
        },
        {
          label: '5. The decision (value vs. index)',
          question: 'The sorted list is $[2, 7, 9]$ and someone asks for the largest element. What do you hand back?',
          answer: 'The value $9$, not its position.',
          choices: [
            { text: 'The number $9$', why: 'The question asks for the element, so give the value.', right: true },
            { text: 'The length $3$', why: 'The length counts the items. It is not one of them.' },
            { text: 'The position $2$', why: 'That is where the biggest number sits, not the number itself.' }
          ],
          code: [
            'sort nums in ascending order',
            'return the value at the last index of nums'
          ],
          added: [1]
        },
        {
          label: '6. The edges (off by one & single item)',
          question: 'Your list has $5$ items numbered from $0$. Which position is last, and what happens with only one item?',
          answer: 'Position $n - 1$. With one item that is position $0$, which still works. The list must not be empty.',
          choices: [
            { text: 'Position $n - 1$', why: 'Numbering starts at $0$, so $5$ items end at position $4$.', right: true },
            { text: 'Position $n$, one past the count', why: 'With numbering from $0$, position $n$ is outside the list.' },
            { text: 'Position $1$ for any list', why: 'Position $1$ is only the second item.' }
          ],
          code: [
            'sort nums in ascending order',
            'return nums[n - 1]'
          ],
          added: [1]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const look = asker(steps, () => ({ items: snap(), vars: { n }, active: [], sorted: [] }), 1);

        steps.push({
          items: snap(),
          say: `Start with ${n} numbers. Put them in order first, so the biggest ends up last.`,
          vars: { n },
          pseudoLine: 0,
          cppLine: 5,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n - 1; i++) {
          let minIdx = i;
          for (let j = i + 1; j < n; j++) {
            if (arr[j].val < arr[minIdx].val) minIdx = j;
          }
          if (minIdx !== i) {
            const tmp = arr[i];
            arr[i] = arr[minIdx];
            arr[minIdx] = tmp;
            steps.push({
              items: snap(),
              say: `Sorting: ${arr[i].val} moves to position ${i}.`,
              vars: { n },
              pseudoLine: 0,
              cppLine: 5,
              active: [],
              compare: [],
              swapping: [i, minIdx],
              sorted: Array.from({ length: i + 1 }, (_, k) => k),
              special: {}
            });
          }
        }

        const allSorted = Array.from({ length: n }, (_, k) => k);
        if (n > 1) {
          look(
            'The list is now in order, smallest first. Where do you read the largest value?',
            [
              pick('At position 0', false, '', 'The smallest value sits there.'),
              pick(`At position ${n - 1}`, true, 'Sorted from small to big, the biggest value is last.', ''),
              pick(`At position ${n}`, false, '', `Positions run from 0 to ${n - 1}, so this is outside the list.`)
            ],
            'The numbers are in order.',
            { sorted: allSorted }
          );
        }
        steps.push({
          items: snap(),
          say: `The list is in order. The last item, at position ${n - 1}, is ${arr[n - 1].val}. Return it.`,
          vars: { n, max: arr[n - 1].val },
          pseudoLine: 1,
          cppLine: 6,
          active: [],
          compare: [],
          swapping: [],
          sorted: allSorted,
          found: [n - 1],
          special: { [n - 1]: 'max' },
          result: arr[n - 1].val
        });

        return steps;
      }
    },
    {
      id: 'scan',
      name: 'Running max',
      wasteful: 'Sorting puts all $n$ numbers in order, which takes about $n \\log n$ steps, but we only wanted the biggest one.',
      idea: 'Take the first number as the best so far. Walk to the right and replace it each time you meet a bigger one.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'best = nums[0]',
        'for i from 1 to n - 1:',
        '  if nums[i] > best:',
        '    best = nums[i]',
        'return best'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int largestElement(const vector<int>& nums) {',
        '    int best = nums[0];',
        '    for (int i = 1; i < static_cast<int>(nums.size()); ++i) {',
        '        if (nums[i] > best) {',
        '            best = nums[i];',
        '        }',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Numbers are read to you one at a time and you may not rearrange them. How do you still know the largest at the end?',
          answer: 'Remember the biggest one so far, and change it when you hear a bigger one.',
          choices: [
            { text: 'Remember the biggest one heard so far', why: 'When the reading stops, the one you hold beats every other.', right: true },
            { text: 'Wait to the end, then think back to all of them', why: 'That asks you to hold every number in your head.' },
            { text: 'Remember only the most recent number', why: 'The last number heard may be a small one.' }
          ],
          code: [
            'keep track of the biggest value seen so far while scanning left to right'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'The list could have $6$ numbers or $6$ million. Which small action do you repeat?',
          answer: 'Visit the next position $i$ and look at it. Here $i$ is the position number.',
          choices: [
            { text: 'Look at the next number in turn', why: 'The same small step works for any length.', right: true },
            { text: 'Sort the part you have seen', why: 'That is far more work than one look per number.' },
            { text: 'Compare each number with all the others', why: 'One comparison with the best so far is enough.' }
          ],
          code: [
            'for each remaining index i:',
            '  look at nums[i]'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Your best so far is $34$ and the next number is $41$. What should one turn of the loop do?',
          answer: 'Compare `nums[i]` with `best`, and replace `best` if `nums[i]` is bigger.',
          choices: [
            { text: 'Compare it with $34$ and keep the bigger one', why: 'Only the winner of this comparison can still be the largest.', right: true },
            { text: 'Add $41$ to $34$', why: 'A total is not the largest item.' },
            { text: 'Compare $41$ with its position number', why: 'The position says where the number is, not how big it is.' }
          ],
          code: [
            'for each remaining index i:',
            '  update best if nums[i] is larger'
          ],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'The list is $[-8, -3, -10]$. What should `best` start as?',
          answer: 'Start with `best = nums[0]`, so the best is always a real item from the list.',
          choices: [
            { text: 'Start it at the first item, $-8$', why: 'Then only real items can ever be the answer.', right: true },
            { text: 'Start it at $0$', why: 'Nothing in this list beats $0$, so you would answer $0$, which is not even there.' },
            { text: 'Start it at the length of the list', why: 'The length is not one of the numbers.' }
          ],
          code: [
            'best = nums[0]',
            'for each remaining index i:',
            '  update best if nums[i] is larger'
          ],
          added: [0]
        },
        {
          label: '5. The decision (condition)',
          question: 'Your best is $27$ and you read another $27$, then later a $30$. When must `best` change?',
          answer: 'When the new number is bigger: if `nums[i] > best`, set `best = nums[i]`.',
          choices: [
            { text: 'Only when the new number is bigger', why: 'An equal number changes nothing, and $30$ takes over.', right: true },
            { text: 'On every number you read', why: 'Then `best` is just the last number read.' },
            { text: 'When the new number is smaller', why: 'That would follow the smallest number instead.' }
          ],
          code: [
            'best = nums[0]',
            'for each remaining index i:',
            '  if nums[i] > best:',
            '    best = nums[i]'
          ],
          added: [2, 3]
        },
        {
          label: '6. The edges (bounds & return)',
          question: 'Index $0$ is already in `best`. Where does $i$ start and stop, and what if there is only one item?',
          answer: 'Start at $1$ and stop at $n - 1$, the last position. With one item the loop does not run and `nums[0]` is returned. The list must not be empty.',
          choices: [
            { text: 'From $1$ to $n - 1$', why: 'That visits every other item exactly once, and none when $n = 1$.', right: true },
            { text: 'From $0$ to $n$, both included', why: 'Position $n$ is one past the end of the list.' },
            { text: 'From $1$ to $n - 2$', why: 'This never looks at the last item.' }
          ],
          code: [
            'best = nums[0]',
            'for i from 1 to n - 1:',
            '  if nums[i] > best:',
            '    best = nums[i]',
            'return best'
          ],
          added: [1, 4]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const look = asker(steps, () => ({ items: snap(), active: [], sorted: [] }));

        let bestIdx = 0;
        let best = arr[0].val;

        steps.push({
          items: snap(),
          say: `Start with the first value, ${best}, as the best so far.`,
          vars: { n, best },
          pseudoLine: 0,
          cppLine: 4,
          active: [0],
          compare: [],
          swapping: [],
          sorted: [],
          special: { 0: 'best' }
        });

        for (let i = 1; i < n; i++) {
          const beats = arr[i].val > best;
          look(
            `best is ${best} and you now read ${arr[i].val}. What happens to best?`,
            [
              pick(`It becomes ${arr[i].val}`, beats, `${arr[i].val} is bigger than ${best}, so it takes over.`, `${arr[i].val} is not bigger than ${best}.`),
              pick(`It stays ${best}`, !beats, `${arr[i].val} is not bigger than ${best}.`, `${arr[i].val} is bigger, so keeping ${best} would miss it.`),
              pick(`${arr[i].val} is added on to it`, false, '', 'best holds one item from the list, not a total.')
            ],
            `Next is position ${i}.`,
            { vars: { n, i, best }, active: [i], special: { [bestIdx]: 'best' }, pointers: { i } }
          );
          steps.push({
            items: snap(),
            say: beats
              ? `${arr[i].val} is bigger than the best so far, ${best}.`
              : `${arr[i].val} is not bigger than ${best}, so ${best} stays.`,
            vars: { n, i, best },
            pseudoLine: 2,
            cppLine: 6,
            active: [i],
            compare: [i, bestIdx],
            swapping: [],
            sorted: [],
            special: { [bestIdx]: 'best' },
            pointers: { i }
          });

          if (beats) {
            best = arr[i].val;
            bestIdx = i;
            steps.push({
              items: snap(),
              say: `The best is now ${best}, from position ${bestIdx}.`,
              vars: { n, i, best },
              pseudoLine: 3,
              cppLine: 7,
              active: [bestIdx],
              compare: [],
              swapping: [],
              sorted: [],
              special: { [bestIdx]: 'best' },
              pointers: { i }
            });
          }
        }

        steps.push({
          items: snap(),
          say: `Every value has been seen. The largest is ${best}.`,
          vars: { n, best },
          pseudoLine: 4,
          cppLine: 10,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          found: [bestIdx],
          special: { [bestIdx]: 'best' },
          result: best
        });

        return steps;
      }
    }
  ],
  slips: [
    'Starting with `best = 0`. If every number is negative, nothing beats $0$ and the answer is wrong.',
    'Sorting the whole list just to read its end, which does far more work than one pass.'
  ],
  quiz: [
    {
      q: 'Someone starts with `best = 0` and runs the one-pass method on $[-5, -2, -9]$. What comes back?',
      choices: [
        {
          text: '$0$',
          why: 'Nothing beats $0$, so the starting value is returned although it is not in the list.',
          right: true
        },
        {
          text: '$-2$',
          why: '$-2$ is not bigger than $0$, so it never replaces it.'
        },
        {
          text: '$-9$',
          why: 'The method only moves to bigger numbers, never to smaller ones.'
        }
      ]
    },
    {
      q: 'The list has a single item, $[6]$. What does the one-pass method do?',
      choices: [
        {
          text: 'Returns $6$ without running the loop',
          why: '`best` starts as $6$ and there is no position $1$ to visit.',
          right: true
        },
        {
          text: 'Fails, as there is nothing to compare',
          why: 'A comparison is not needed when there is only one candidate.'
        },
        {
          text: 'Returns $0$',
          why: '`best` starts as the first item, not as $0$.'
        }
      ]
    },
    {
      q: 'The biggest number appears twice, as in $[4, 9, 9, 1]$. What should the method return?',
      choices: [
        {
          text: '$9$',
          why: 'The largest value is $9$, however many times it appears.',
          right: true
        },
        {
          text: '$18$, both copies together',
          why: 'The task asks for a value in the list, not a total.'
        },
        {
          text: 'The second largest, $4$',
          why: 'A tie for first does not change which value is biggest.'
        }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'The one-pass way looks at each of the other $n - 1$ numbers once, so the work grows in step with $n$, the length. Sorting first takes $O(n \\log n)$.',
    space: '$O(1)$',
    spaceExplain: 'The one-pass way stores only `best` and the position `i`. The sort-first code here works on a copy of the list, which takes $O(n)$ extra space.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/largest-element',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/find-the-largest-element-in-an-array'
  }
};
