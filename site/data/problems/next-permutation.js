import { L, box, dot, travel, label, bars } from '../../js/art.js';

export default {
  slug: 'next-permutation',
  topic: 'arrays',
  title: 'Next Permutation',
  summary: 'Reorder the numbers in place into the very next arrangement in dictionary order; after the last arrangement, go back to the smallest one.',
  defaultNumbers: [2, 1, 5, 4, 3, 0],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 2);
    if (Math.random() < 0.2) {
      const nums = Array.from({ length: n }, () => Math.floor(Math.random() * 9));
      return nums.sort((a, b) => b - a);
    }
    const nums = Array.from({ length: n }, () => Math.floor(Math.random() * 9));
    if (Math.random() < 0.3) {
      nums[n - 1] = nums[n - 2];
    }
    return nums;
  },
  expected(input) {
    const a = [...input];
    const n = a.length;
    if (n <= 1) return a;
    let i = n - 2;
    while (i >= 0 && a[i] >= a[i + 1]) i--;
    if (i >= 0) {
      let j = n - 1;
      while (a[j] <= a[i]) j--;
      [a[i], a[j]] = [a[j], a[i]];
    }
    let l = i + 1;
    let r = n - 1;
    while (l < r) {
      [a[l], a[r]] = [a[r], a[l]];
      l++;
      r--;
    }
    return a;
  },
  art: {
    // Shows: bars with a rising pivot in clay followed by a descending tail in blue, with a swap arc
    why:
      bars([30, 18, 62, 50, 38, 12], ['', 'clay', 'blue', 'blue', 'sage', 'blue'], { x0: 26, baseY: 98, w: 20, gap: 8 }) +
      L('M64 70Q106 16 148 54', 'stroke-dasharray="3 3"') +
      travel('M64 70Q106 16 148 54', 'sage', '2.8s') +
      dot(64, 70, 'clay', 3.5) +
      dot(148, 54, 'sage', 3.5) +
      label(110, 118, 'bump pivot, reverse tail'),
    // Shows: a descending suffix flipping cleanly into ascending order like an odometer wheel
    story:
      box(22, 22, 34, 24, 'sand') +
      box(62, 22, 34, 24, 'blue') +
      box(102, 22, 34, 24, 'blue') +
      box(142, 22, 34, 24, 'blue') +
      label(39, 38, '1') +
      label(79, 38, '5') +
      label(119, 38, '4') +
      label(159, 38, '3') +
      L('M119 50V74') +
      L('M114 68L119 74L124 68') +
      box(22, 78, 34, 24, 'sage') +
      box(62, 78, 34, 24, 'sage') +
      box(102, 78, 34, 24, 'sage') +
      box(142, 78, 34, 24, 'sage') +
      label(39, 94, '3') +
      label(79, 94, '1') +
      label(119, 94, '4') +
      label(159, 94, '5') +
      label(110, 120, 'smallest step upward'),
    // Shows: a strictly descending suffix [5, 4, 3] after swapping pivot with 3, asking how to sort it cheaply
    guess:
      box(26, 40, 36, 30, 'sage') +
      box(70, 40, 36, 30, 'blue') +
      box(114, 40, 36, 30, 'blue') +
      box(158, 40, 36, 30, 'blue') +
      label(44, 59, '3') +
      label(88, 59, '5') +
      label(132, 59, '4') +
      label(176, 59, '1') +
      L('M88 34Q132 14 176 34', 'stroke-dasharray="3 3"') +
      dot(88, 34, 'clay', 3.5) +
      dot(176, 34, 'clay', 3.5) +
      label(110, 96, 'tail is still descending') +
      label(110, 116, 'sort or just reverse?')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  vector<vector<int>> fixed = {',
    '    {},',
    '    {1},',
    '    {1, 2},',
    '    {2, 1},',
    '    {3, 2, 1},',
    '    {1, 1, 5},',
    '    {2, 2, 2},',
    '    {2, 1, 5, 4, 3, 0, 0},',
    '    {-3, -1, -2}',
    '  };',
    '  for (auto a : fixed) {',
    '    auto b = a;',
    '    nextPermutation(a);',
    '    next_permutation(b.begin(), b.end());',
    '    if (a != b) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    int n = rand() % 14;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = rand() % 11 - 5;',
    '    auto b = a;',
    '    nextPermutation(a);',
    '    next_permutation(b.begin(), b.end());',
    '    if (a != b) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You can walk through every ordering of a list one at a time, without storing any of them.',
    uses: [
      {
        title: 'Trying every order',
        detail: 'A test that runs a few tasks in every possible order can step from one order to the next.'
      },
      {
        title: 'Built into C++',
        detail: 'The standard library offers this as `std::next_permutation`, and it handles repeated values.'
      }
    ]
  },
  story: {
    title: 'Like a counter made of tiles',
    text: 'Imagine a number built from a fixed set of digit tiles. If the tiles on the right already go from high to low, no shuffling of those alone can make a bigger number. You must raise a tile further left, by as little as possible, and then set everything after it from low to high.'
  },
  guessFirst: {
    question: 'You have just made your digit bigger, and the tiles after it read $5$, $4$, $1$, still from high to low. You want that tail as small as possible. What is the least work?',
    choices: [
      'Sort the three tiles from scratch',
      'Leave them as they are',
      'Simply reverse their order'
    ],
    correctIndex: 2,
    explanation: 'A tail that goes from high to low becomes low to high when you read it backwards: $1$, $4$, $5$. No sorting is needed.'
  },
  onlyOneNote: 'Listing every arrangement in order and picking the next one blows up quickly, since $n$ items have $n!$ arrangements. The method here goes straight to the next one.',
  approaches: [
    {
      id: 'pivot-swap-reverse',
      name: 'Pivot, swap and reverse',
      wasteful: null,
      idea: 'From the right, find the first position $i$ whose number is smaller than the one after it (the pivot). Swap it with the smallest bigger number to its right, then reverse everything after position $i$.',
      hasCallStack: false,
      pseudo: [
        'i = n - 2',
        'while i >= 0 and nums[i] >= nums[i + 1]:',
        '  i = i - 1',
        'if i >= 0:',
        '  j = n - 1',
        '  while nums[j] <= nums[i]:',
        '    j = j - 1',
        '  swap(nums[i], nums[j])',
        'reverse nums[i + 1 .. n - 1]'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'void nextPermutation(vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    if (n <= 1) return;',
        '    int i = n - 2;',
        '    while (i >= 0 && nums[i] >= nums[i + 1]) {',
        '        --i;',
        '    }',
        '    if (i >= 0) {',
        '        int j = n - 1;',
        '        while (nums[j] <= nums[i]) {',
        '            --j;',
        '        }',
        '        swap(nums[i], nums[j]);',
        '    }',
        '    reverse(nums.begin() + i + 1, nums.end());',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You want to make a number just a little bigger using the same digits. Where should you make the change?',
          answer: 'As far right as possible: raise one digit a little, then make what follows as small as possible.',
          choices: [
            { text: 'As far to the right as you can', why: 'Changes on the right move the value the least.', right: true },
            { text: 'At the first digit on the left', why: 'That jumps far past the next number.' },
            { text: 'At the largest digit', why: 'The largest digit cannot be raised.' }
          ],
          code: [
            'find rightmost ascent pivot, swap with next larger in tail, reverse tail'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (backward scans)',
          question: 'Both searches start at the right end and walk left. What is each looking for?',
          answer: 'The first finds the pivot, the spot where the tail stops descending. The second finds the smallest tail value bigger than the pivot.',
          choices: [
            { text: 'First the pivot, then a partner bigger than it', why: 'The partner replaces the pivot, raising it as little as possible.', right: true },
            { text: 'Two equal numbers', why: 'Swapping equal numbers changes nothing.' },
            { text: 'The largest number, then the smallest', why: 'Neither search is about the overall largest or smallest.' }
          ],
          code: [
            'scan i backward while nums[i] >= nums[i + 1]',
            'if pivot i exists:',
            '  scan j backward while nums[j] <= nums[i]',
            '  swap(nums[i], nums[j])',
            'reverse the suffix after i'
          ],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'At position $i$ you see $5$, and its right neighbour is $4$. What do you do?',
          answer: 'Keep walking left: from here on the tail is still descending and cannot be made bigger.',
          choices: [
            { text: 'Move one step left', why: 'This pair gives no way to go up.', right: true },
            { text: 'Swap the two', why: 'Swapping a bigger number to the right makes the value smaller.' },
            { text: 'Stop, this is the pivot', why: 'A pivot is smaller than its right neighbour.' }
          ],
          code: [
            'while i >= 0 and nums[i] >= nums[i + 1]:',
            '  i = i - 1',
            'if i >= 0:',
            '  while nums[j] <= nums[i]:',
            '    j = j - 1',
            '  swap(nums[i], nums[j])',
            'reverse nums[i + 1 .. n - 1]'
          ],
          added: [0, 1, 3, 4, 6]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Call the pivot position $i$ and the partner position $j$. Where do they start?',
          answer: '$i$ starts at $n - 2$, so that $i + 1$ exists. $j$ starts at the last position, $n - 1$.',
          choices: [
            { text: '$i$ at $n - 2$ and $j$ at $n - 1$', why: 'Every pair is checked from the right end.', right: true },
            { text: '$i$ at $n - 1$ and $j$ at $n - 1$', why: '$i + 1$ would fall outside the list.' },
            { text: 'Both at $0$', why: 'That would change the leftmost position first.' }
          ],
          code: [
            'i = n - 2',
            'while i >= 0 and nums[i] >= nums[i + 1]:',
            '  i = i - 1',
            'if i >= 0:',
            '  j = n - 1',
            '  while nums[j] <= nums[i]:',
            '    j = j - 1',
            '  swap(nums[i], nums[j])',
            'reverse nums[i + 1 .. n - 1]'
          ],
          added: [0, 4]
        },
        {
          label: '5. The decision (strict inequalities for duplicates)',
          question: 'The list is `[1, 2, 2]`. Why does the first search skip over equal neighbours?',
          answer: 'Equal numbers cannot make a bigger arrangement when swapped, so the pivot must be strictly smaller than its neighbour.',
          choices: [
            { text: 'Swapping equals changes nothing', why: 'So the walk must go on to a real rise.', right: true },
            { text: 'Equal numbers are always in the right place', why: 'They may still move when the tail is reversed.' },
            { text: 'To make the loop shorter', why: 'It makes the loop longer, and it is needed for a correct answer.' }
          ],
          code: [
            'i = n - 2',
            'while i >= 0 and nums[i] >= nums[i + 1]:',
            '  i = i - 1',
            'if i >= 0:',
            '  j = n - 1',
            '  while nums[j] <= nums[i]:',
            '    j = j - 1',
            '  swap(nums[i], nums[j])',
            'reverse nums[i + 1 .. n - 1]'
          ],
          added: [1, 5]
        },
        {
          label: '6. The edges (already largest & tiny arrays)',
          question: 'The walk runs off the left end, so $i$ is $-1$. What does that mean?',
          answer: 'The list is the largest arrangement. Skip the swap and reverse the whole list to get the smallest.',
          choices: [
            { text: 'Reverse the whole list', why: 'A fully descending list becomes fully ascending.', right: true },
            { text: 'Swap the first and last numbers', why: 'There is no pivot, so there is nothing to swap.' },
            { text: 'Something went wrong', why: 'It is a normal case.' }
          ],
          code: [
            'i = n - 2',
            'while i >= 0 and nums[i] >= nums[i + 1]:',
            '  i = i - 1',
            'if i >= 0:',
            '  j = n - 1',
            '  while nums[j] <= nums[i]:',
            '    j = j - 1',
            '  swap(nums[i], nums[j])',
            'reverse nums[i + 1 .. n - 1]'
          ],
          added: [3, 8]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        if (n <= 1) {
          steps.push({
            items: snap(),
            say: 'With fewer than two numbers there is only one arrangement.',
            vars: { n },
            pseudoLine: 8,
            cppLine: 6,
            active: [],
            compare: [],
            swapping: [],
            sorted: n === 1 ? [0] : [],
            special: {},
            result: arr.map((it) => it.val)
          });
          return steps;
        }

        let i = n - 2;
        steps.push({
          items: snap(),
          say: `Start at i = ${i} and walk left, looking for a number smaller than the one after it.`,
          vars: { n, i },
          pseudoLine: 0,
          cppLine: 7,
          active: [i, i + 1],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          pointers: { i }
        });

        let asked = 0;
        const pivotAsk = () => {
          const a = arr[i].val;
          const b = arr[i + 1].val;
          return {
            say: `Compare position ${i} (${a}) with its right neighbour (${b}).`,
            ask: {
              q: `At i you see ${a}, and the next number is ${b}. What now?`,
              choices: [
                { text: 'Stop here: i is the pivot', why: a < b ? `${a} is smaller than ${b}, so it can be raised.` : `${a} is not smaller than ${b}.`, right: a < b },
                { text: 'Swap these two neighbours', why: a < b ? 'The pivot may have a better partner further right.' : 'That would not make the arrangement bigger.' },
                { text: 'Move i one step left', why: a >= b ? 'The tail is still descending, so nothing here can go up.' : `${a} is smaller than ${b}: this is the spot you wanted.`, right: a >= b }
              ]
            },
            pseudoLine: 1,
            cppLine: 8,
            special: {}
          };
        };

        while (i >= 0 && arr[i].val >= arr[i + 1].val) {
          const look = asked < 2 ? (asked++, pivotAsk()) : null;
          steps.push({
            items: snap(),
            say: `${arr[i].val} is not smaller than ${arr[i + 1].val}. The tail is still descending, so move i left.`,
            vars: { n, i },
            pseudoLine: [1, 2],
            cppLine: [8, 9],
            active: [i, i + 1],
            compare: [i, i + 1],
            swapping: [],
            sorted: [],
            special: {},
            pointers: { i }
          });
          if (look) Object.assign(steps[steps.length - 1], look);
          i--;
        }

        if (i >= 0) {
          steps.push({
            items: snap(),
            say: `${arr[i].val} is smaller than ${arr[i + 1].val}, so position ${i} is the pivot.`,
            vars: { n, i },
            pseudoLine: 3,
            cppLine: 11,
            active: [i],
            compare: [i, i + 1],
            swapping: [],
            sorted: [],
            special: { [i]: 'pivot' },
            pointers: { i }
          });
          if (asked < 3) {
            asked++;
            Object.assign(steps[steps.length - 1], pivotAsk());
          }

          const partnerAsk = () => {
            const p = arr[i].val;
            const v = arr[j].val;
            return {
              say: `The pivot is ${p}. Position j holds ${v}.`,
              ask: {
                q: `The pivot is ${p} and you are looking at ${v}. What now?`,
                choices: [
                  { text: 'Move j one step left', why: v <= p ? `${v} is not bigger than ${p}, so it cannot take its place.` : `${v} is bigger than ${p}, and it is the first such number from the right.`, right: v <= p },
                  { text: `Swap ${v} with the pivot`, why: v > p ? 'It is the smallest number in the tail that is bigger than the pivot.' : `${v} is not bigger than ${p}.`, right: v > p },
                  { text: 'Reverse the tail before swapping', why: 'The partner has to be chosen and swapped first.' }
                ]
              },
              pseudoLine: 5,
              cppLine: 13
            };
          };

          let j = n - 1;
          while (arr[j].val <= arr[i].val) {
            const look = asked < 4 ? (asked++, partnerAsk()) : null;
            steps.push({
              items: snap(),
              say: `${arr[j].val} is not bigger than the pivot ${arr[i].val}. Move j left.`,
              vars: { n, i, j },
              pseudoLine: [5, 6],
              cppLine: [13, 14],
              active: [j],
              compare: [i, j],
              swapping: [],
              sorted: [],
              special: { [i]: 'pivot' },
              pointers: { i, j }
            });
            if (look) Object.assign(steps[steps.length - 1], look);
            j--;
          }

          steps.push({
            items: snap(),
            say: `${arr[j].val} is the first number from the right that beats the pivot ${arr[i].val}. Swap them.`,
            vars: { n, i, j },
            pseudoLine: 7,
            cppLine: 16,
            active: [i, j],
            compare: [i, j],
            swapping: [],
            sorted: [],
            special: { [i]: 'pivot', [j]: 'next' },
            pointers: { i, j }
          });
          if (asked < 4) {
            asked++;
            Object.assign(steps[steps.length - 1], partnerAsk(), { special: { [i]: 'pivot' } });
          }

          const tmp = arr[i];
          arr[i] = arr[j];
          arr[j] = tmp;

          steps.push({
            items: snap(),
            say: `Swapped. Now reverse everything after position ${i}: it is still in descending order.`,
            vars: { n, i, j },
            pseudoLine: 7,
            cppLine: 16,
            active: [],
            compare: [],
            swapping: [i, j],
            sorted: [],
            special: { [i]: 'bumped' },
            pointers: { i }
          });
        } else {
          steps.push({
            items: snap(),
            say: 'The whole list is descending, so this is the last arrangement. Reverse all of it to start over.',
            vars: { n, i },
            pseudoLine: 8,
            cppLine: 18,
            active: [],
            compare: [],
            swapping: [],
            sorted: [],
            special: {}
          });
        }

        let left = i + 1;
        let right = n - 1;
        while (left < right) {
          const tmp = arr[left];
          arr[left] = arr[right];
          arr[right] = tmp;
          steps.push({
            items: snap(),
            say: `Reversing: positions ${left} and ${right} trade places.`,
            vars: { left, right },
            pseudoLine: 8,
            cppLine: 18,
            active: [],
            compare: [],
            swapping: [left, right],
            sorted: [],
            special: i >= 0 ? { [i]: 'bumped' } : {},
            pointers: { left, right },
            range: [i + 1, n - 1]
          });
          left++;
          right--;
        }

        const result = arr.map((it) => it.val);
        steps.push({
          items: snap(),
          say: `Done. The next arrangement is [${result.join(', ')}].`,
          vars: { n },
          pseudoLine: 8,
          cppLine: 18,
          active: [],
          compare: [],
          swapping: [],
          sorted: Array.from({ length: n }, (_, k) => k),
          special: {},
          result
        });

        return steps;
      }
    }
  ],
  slips: [
    'Using `>` instead of `>=` when looking for the pivot, or `<` instead of `<=` when looking for the swap partner. Repeated values then break it.',
    'Forgetting the case `i == -1`, where the list is already the largest arrangement. Using `nums[-1]` reads outside the list.',
    'Sorting the tail when reversing it is enough, since the tail is already in descending order.'
  ],
  quiz: [
    {
      q: 'What comes right after `[3, 2, 1]`?',
      choices: [
        { text: '`[1, 2, 3]`', why: 'This was the largest, so it goes back to the smallest.', right: true },
        { text: '`[3, 2, 1]` again', why: 'The order wraps around to the start.' },
        { text: '`[3, 1, 2]`', why: 'That is smaller than the one you had, but not the smallest.' }
      ]
    },
    {
      q: 'What comes right after `[1, 3, 2]`?',
      choices: [
        { text: '`[2, 1, 3]`', why: 'The $1$ rises to $2$ and the rest go from low to high.', right: true },
        { text: '`[2, 3, 1]`', why: 'The tail after the $2$ still has to be reversed.' },
        { text: '`[1, 2, 3]`', why: 'That is smaller than what you had.' }
      ]
    },
    {
      q: 'What comes right after `[1, 5, 1]`?',
      choices: [
        { text: '`[5, 1, 1]`', why: 'Only the first $1$ can rise, to $5$, and the rest are the two ones.', right: true },
        { text: '`[1, 5, 1]` again', why: 'That is the list you started with, and a bigger arrangement exists.' },
        { text: '`[1, 1, 5]`', why: 'That is smaller than what you had.' }
      ]
    }
  ],
  history: 'This method is very old. Donald Knuth credits it to Narayana Pandita, a mathematician in India in the 14th century.',
  cost: {
    time: '$O(n)$',
    timeExplain: '$n$ is the number of items. At most: one walk to find the pivot, one to find its partner, and one to reverse the tail.',
    space: '$O(1)$',
    spaceExplain: 'Everything happens inside the list, with a few position variables.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/next-permutation',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/recursion-and-backtracking/next-permutation'
  }
};
