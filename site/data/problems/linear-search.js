import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'linear-search',
  topic: 'arrays',
  title: 'Linear Search',
  summary: 'Look through a list one item at a time and return the position of the value you want, or -1 if it is not there.',
  defaultInput: {
    nums: [14, 5, 29, 8, 29, 3],
    target: 29
  },
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 3);
    const nums = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 45));
    let target;
    if (Math.random() < 0.72) {
      target = nums[Math.floor(Math.random() * n)];
    } else {
      target = 1 + Math.floor(Math.random() * 45);
      while (nums.includes(target)) {
        target = 1 + Math.floor(Math.random() * 50);
      }
    }
    return { nums, target };
  },
  expected(input) {
    return input.nums.indexOf(input.target);
  },
  art: {
    // Shows: a row of unsorted boxes with a scanner moving left to right until it hits the matching box
    why:
      box(14, 48, 28, 32) +
      box(48, 48, 28, 32) +
      box(82, 48, 28, 32) +
      box(116, 48, 28, 32, 'sage') +
      box(150, 48, 28, 32) +
      box(184, 48, 28, 32) +
      L('M28 36H130') +
      L('M124 31L130 36L124 41') +
      travel('M28 36H130', 'blue', '3.0s') +
      dot(130, 64, 'sage') +
      label(110, 108, 'check one by one'),
    // Shows: a sentinel copy of the target placed at the extra end slot so the loop needs only one check
    story:
      box(16, 48, 28, 32) +
      box(50, 48, 28, 32) +
      box(84, 48, 28, 32) +
      box(118, 48, 28, 32) +
      box(160, 48, 36, 32, 'clay') +
      L('M152 38V92', 'stroke-dasharray="4 3"') +
      L('M30 34H178') +
      travel('M30 34H178', 'clay', '3.2s') +
      label(178, 68, 'target') +
      label(178, 106, 'sentinel') +
      label(76, 106, 'no i < n check'),
    // Shows: a 1,000-slot bar with a target dot hidden somewhere inside and a ? marker
    guess:
      box(20, 46, 180, 32, 'sand') +
      L('M65 46V78M110 46V78M155 46V78', 'stroke-dasharray="3 3"') +
      label(87, 66, '?') +
      label(110, 106, '1,000 shuffled items')
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a, int t) {',
    '    for (int i = 0; i < (int)a.size(); ++i) if (a[i] == t) return i;',
    '    return -1;',
    '  };',
    '  vector<pair<vector<int>, int>> fixed = {',
    '    {{}, 5}, {{7}, 7}, {{7}, 3}, {{4, 4, 4}, 4}, {{1, 2, 3, 4}, 4}, {{-5, 0, 9}, -5}',
    '  };',
    '  for (auto& [a, t] : fixed) {',
    '    if (linearSearch(a, t) != ref(a, t)) return 1;',
    '  }',
    '  for (int tc = 0; tc < 200; ++tc) {',
    '    vector<int> a(rand() % 35);',
    '    for (int& x : a) x = rand() % 30 - 10;',
    '    int t = (tc % 3 == 0 && !a.empty()) ? a[rand() % a.size()] : (rand() % 40 - 15);',
    '    if (linearSearch(a, t) != ref(a, t)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'If a list is in no particular order, you have no shortcut. You look at one item, then the next, until you find it.',
    uses: [
      {
        title: 'Lists in no order',
        detail: 'A pile of new messages or log lines is not sorted, so you check them one by one.'
      },
      {
        title: 'Very short lists',
        detail: 'With only a few items, a plain loop is quick and there is nothing to set up first.'
      }
    ]
  },
  story: {
    title: 'A neat trick',
    text: 'There is a neat trick called sentinel search. Put an extra copy of the target at the very end of the list. Now the loop is sure to find it, so it no longer has to ask "am I past the end?" on every turn. When it stops, check whether it stopped on a real item or on the extra copy.'
  },
  guessFirst: {
    question: 'You look for your friend in a queue of $1{,}000$ people standing in random order, checking faces from the front. You do this on many different days. Where does your friend usually turn up?',
    choices: [
      'Near the front, so the search is quick',
      'Anywhere, so halfway along on average',
      'Near the back, so you check almost everyone'
    ],
    correctIndex: 1,
    explanation: 'Every place in the queue is equally likely. Some days you are lucky and some days you are not, and it averages out to about halfway: around $500$ checks.'
  },
  onlyOneNote: 'Without sorting or extra memory like a hash table, every unseen slot could hold the target, so a left-to-right scan is the only exact approach.',
  approaches: [
    {
      id: 'scan',
      name: 'Linear scan',
      wasteful: null,
      idea: 'Walk from index $0$ to $n - 1$. The moment you see the target, return its index; if the loop finishes, return $-1$.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'n = length of nums',
        'for i from 0 to n - 1:',
        '  if nums[i] == target:',
        '    return i',
        'return -1'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int linearSearch(const vector<int>& nums, int target) {',
        '    int n = static_cast<int>(nums.size());',
        '    for (int i = 0; i < n; ++i) {',
        '        if (nums[i] == target) {',
        '            return i;',
        '        }',
        '    }',
        '    return -1;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Your friend hides one number under one of six cups, in no order. What is a plan that can never miss it?',
          answer: 'Lift the cups one by one, from the left, and stop when you see the number.',
          choices: [
            { text: 'Lift the middle cup, then ignore one half', why: 'The cups are in no order, so the middle one tells you nothing about which side to drop.' },
            { text: 'Lift them one by one until you see it', why: 'Every cup gets lifted in turn, so the number cannot slip past you.', right: true },
            { text: 'Keep lifting random cups until you get lucky', why: 'You may lift the same cup again and again, and never know when to give up.' }
          ],
          code: [
            'walk from left to right and stop at the first match'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'You will do the same small action over and over. Which one, when the list has $6$ items or $6$ million?',
          answer: 'Step to the next position and look. We call the position $i$.',
          choices: [
            { text: 'Step to the next position and look', why: 'It is the same action however long the list is, so it becomes the loop.', right: true },
            { text: 'Write one line of code for every position', why: 'That only works if you know the length in advance.' },
            { text: 'Put the list in order before every look', why: 'That is far more work than looking.' }
          ],
          code: [
            'for each index i in nums:',
            '  inspect the current slot'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You are at position $3$, and you want $29$. Which comparison tells you that you have found it?',
          answer: 'Compare what is stored there, `nums[i]`, with the `target`.',
          choices: [
            { text: '$3$ against $29$', why: 'That compares the position with the number you want. You need what is stored at position $3$.' },
            { text: 'The item here against the item before it', why: 'Neighbours tell you about order, not about whether you found $29$.' },
            { text: 'The item stored at position $3$ against $29$', why: 'The value at the position is what has to match.', right: true }
          ],
          code: [
            'for each index i in nums:',
            '  check if nums[i] matches target'
          ],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'You have to stop halfway and hand the search to a friend. What is the least they need to carry on?',
          answer: 'The number you want (`target`), where you are ($i$), and how long the list is ($n$).',
          choices: [
            { text: 'Every item you have already looked at', why: 'Those are ruled out. Knowing where you are is enough.' },
            { text: 'The target, your position, and the length', why: 'With these your friend knows what to look for, where to go on and when to stop.', right: true },
            { text: 'Only the number you want', why: 'Without your position they would have to start again.' }
          ],
          code: [
            'n = length of nums',
            'for each index i in nums:',
            '  check if nums[i] matches target'
          ],
          added: [0]
        },
        {
          label: '5. The decision (condition)',
          question: 'The number $29$ is at positions $2$ and $4$. You have just reached position $2$. What should happen?',
          answer: 'Return $2$ at once. The task asks for the first place it appears.',
          choices: [
            { text: 'Answer $2$ and stop', why: 'This is the first place it appears, so nothing further can change the answer.', right: true },
            { text: 'Keep going in case there is another', why: 'You would end up answering $4$, which is not the first.' },
            { text: 'Answer $29$', why: 'You were asked where it is, and you already knew its value.' }
          ],
          code: [
            'n = length of nums',
            'for each index i in nums:',
            '  if nums[i] == target:',
            '    return i'
          ],
          added: [2, 3]
        },
        {
          label: '6. The edges (bounds & not found)',
          question: 'Someone gets back the answer $0$ and another person gets $-1$. What should each of them believe?',
          answer: '$0$ means it is at the very first position. $-1$ means it is nowhere, and you can only say that after the loop has finished.',
          choices: [
            { text: 'Both mean it was not found', why: '$0$ is a real position, the first one.' },
            { text: '$0$ means found at the start, $-1$ means not there at all', why: '$-1$ can never be a position, so it is safe to use for "nowhere".', right: true },
            { text: '$-1$ means it was not at the current position', why: 'You do not return for one miss. You return $-1$ only after checking everything.' }
          ],
          code: [
            'n = length of nums',
            'for i from 0 to n - 1:',
            '  if nums[i] == target:',
            '    return i',
            'return -1'
          ],
          added: [1, 4]
        }
      ],
      generateSteps(input) {
        const nums = input.nums;
        const target = input.target;
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        steps.push({
          items: snap(),
          say: `Start with ${n} numbers and look for target = ${target}.`,
          vars: { n, target },
          pseudoLine: 0,
          cppLine: 4,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n; i++) {
          const match = arr[i].val === target;
          const last = i === n - 1;
          const moveOn = !match && !last;
          steps.push({
            items: snap(),
            say: `Look at position ${i}: the value is ${arr[i].val}. You want ${target}.`,
            ask: i < 3 ? {
              q: `You are looking at ${arr[i].val} and you want ${target}. What is the sensible move?`,
              choices: [
                {
                  text: 'Move to the next position',
                  why: moveOn ? `${arr[i].val} is not ${target}, and there are items left.` : match ? 'This one matches, so there is nothing left to look for.' : 'This was the last item. There is no next position.',
                  right: moveOn
                },
                {
                  text: `Return ${i}`,
                  why: match ? `${arr[i].val} is what you want, so give back its position.` : `${arr[i].val} is not ${target}.`,
                  right: match
                },
                {
                  text: 'Return -1',
                  why: !match && last ? 'Every item has been checked and none matched.' : match ? 'You just found it.' : 'There are still items you have not looked at.',
                  right: !match && last
                }
              ]
            } : undefined,
            vars: { n, target, i },
            pseudoLine: 2,
            cppLine: 6,
            active: [i],
            compare: [i],
            swapping: [],
            sorted: [],
            special: {},
            pointers: { i }
          });

          if (match) {
            steps.push({
              items: snap(),
              say: `Found ${target} at index ${i}. Return ${i}.`,
              vars: { n, target, i },
              pseudoLine: 3,
              cppLine: 7,
              active: [],
              compare: [],
              swapping: [],
              sorted: [],
              found: [i],
              special: { [i]: 'found' },
              pointers: { i },
              result: i
            });
            return steps;
          }
        }

        steps.push({
          items: snap(),
          say: `Reached the end without finding ${target}. Return -1.`,
          vars: { n, target },
          pseudoLine: 4,
          cppLine: 10,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          result: -1
        });

        return steps;
      }
    }
  ],
  slips: [
    'Giving back the value instead of its position $i$.',
    'Returning $-1$ inside the loop, which gives up after one item.',
    'Carrying on after a match, which finds the last copy instead of the first.'
  ],
  quiz: [
    {
      q: 'You and a friend search the same list for $9$. You start from the left, they start from the right. The list is [4, 9, 2, 9]. What happens?',
      choices: [
        { text: 'You both give the same position', why: 'There are two 9s, and each of you meets a different one first.' },
        { text: 'You say position $1$, they say position $3$', why: 'Each search stops at the first 9 it meets, so the direction matters.', right: true },
        { text: 'Only you find it', why: 'Starting from the right still looks at every item if it has to.' }
      ]
    },
    {
      q: 'You are handed an empty list and asked to find $7$. What is the honest answer, and why?',
      choices: [
        { text: '$0$, because nothing was checked', why: '$0$ claims that 7 is in the first position.' },
        { text: 'It cannot be answered', why: 'It can: 7 is clearly not in an empty list.' },
        { text: '$-1$, because it is not there', why: 'There is nothing to look at, so the loop is skipped and $-1$ is returned.', right: true }
      ]
    },
    {
      q: 'A list grows from $50$ items to $5000$. In the worst case, what happens to the work?',
      choices: [
        { text: 'It grows about $100$ times', why: 'You may have to look at every item, so the work grows with the list.', right: true },
        { text: 'It stays about the same', why: 'Every new item is one more place the target could be hiding.' },
        { text: 'It only doubles', why: 'That would mean skipping most of the items.' }
      ]
    }
  ],
  history: 'Nobody is known as the inventor of linear search. It is how people have always looked through an unsorted pile, long before computers. Programmers usually call it sequential search. Donald Knuth describes it under that name in volume 3 of The Art of Computer Programming, first published in 1973, including the extra-copy trick.',
  cost: {
    time: '$O(n)$ worst, $O(1)$ best',
    timeExplain: 'Best case, the first item matches and you stop after $1$ look. Worst case, you look at all $n$ items.',
    space: '$O(1)$',
    spaceExplain: 'You only keep the position $i$ and the length $n$, however long the list is.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/linear-search',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/linear-search-algorithm'
  }
};
