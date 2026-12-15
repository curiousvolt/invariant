import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'linear-search',
  topic: 'arrays',
  title: 'Linear Search',
  summary: 'Scan an array from left to right and return the first index where the target value appears, or -1 if it is absent.',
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
      travel('M28 34H192', 'blue', '3.4s') +
      label(110, 66, '?') +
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
    hook: 'When data has no order and no index, checking one item at a time is the fastest anyone can do.',
    uses: [
      {
        title: 'Unsorted or streaming lists',
        detail: 'Log entries, freshly arrived packets, or small unsortable records have no shortcut until you build an index.'
      },
      {
        title: 'Tiny arrays beat clever structures',
        detail: 'For a handful of items, a straight loop stays cache-friendly and finishes before a hash lookup even computes a hash.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'Even a plain loop has a neat systems trick: sentinel linear search. By temporarily placing a copy of the target at the end of the array, the loop is guaranteed to find a match, so it can drop the bounds check $i < n$ from every iteration and only check whether it stopped at the real data or the sentinel.'
  },
  guessFirst: {
    question: 'You run Linear Search on a shuffled list of $1{,}000$ distinct numbers, and the target is guaranteed to be inside. On average, how many items do you inspect?',
    choices: [
      'About $100$ items',
      'About $500$ items',
      'All $1{,}000$ items'
    ],
    correctIndex: 1,
    explanation: 'Because every position from $1$ to $1{,}000$ is equally likely, the average number of checks is $\\frac{1 + 1{,}000}{2} = 500.5$ — roughly half the list.'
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
          question: 'How do you find a target value in an unsorted list?',
          answer: 'Check each slot from left to right and stop as soon as you see the target.',
          code: [
            'walk from left to right and stop at the first match'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What action repeats across the array?',
          answer: 'Walk an index $i$ across every position in `nums` from left to right.',
          code: [
            'for each index i in nums:',
            '  inspect the current slot'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What do we check at each position $i$?',
          answer: 'Compare the value `nums[i]` against `target`.',
          code: [
            'for each index i in nums:',
            '  check if nums[i] matches target'
          ],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What values do we need to track so the loop knows when to stop?',
          answer: 'Store the array length $n$ alongside the current index $i$ and the given `target`.',
          code: [
            'n = length of nums',
            'for each index i in nums:',
            '  check if nums[i] matches target'
          ],
          added: [0]
        },
        {
          label: '5. The decision (condition)',
          question: 'What happens the moment a slot matches `target`?',
          answer: 'Return $i$ immediately so we give back the first matching index without scanning further.',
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
          question: 'Where does $i$ start and stop, and what if `nums` is empty or has no match?',
          answer: 'Run $i$ from $0$ to $n - 1$. If the loop finishes without a match (including when $n = 0$), return $-1$.',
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
          steps.push({
            items: snap(),
            say: match
              ? `Check nums[${i}] (${arr[i].val}) == ${target}. Match!`
              : `Check nums[${i}] (${arr[i].val}) != ${target}. Keep scanning.`,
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
    'Returning the value nums[i] instead of its index $i$.',
    'Returning $-1$ inside the else branch of the loop, which quits after checking only index $0$.',
    'Continuing the scan after finding a match, which returns the last occurrence instead of the first.'
  ],
  cost: {
    time: '$O(n)$ worst, $O(1)$ best',
    timeExplain: 'If the target sits at index $0$, we stop in $1$ step. If it is at the end or missing, we check all $n$ elements.',
    space: '$O(1)$',
    spaceExplain: 'Only the loop index $i$ and length $n$ are stored.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/linear-search',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/linear-search-algorithm'
  }
};
