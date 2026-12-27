export default {
  slug: 'search-x-in-sorted-array',
  topic: 'binary-search',
  title: 'Search X in sorted array',
  summary: 'Find the position of `target` in a list that is sorted from small to large and has no repeats. Return $-1$ if it is not there.',
  defaultInput: { nums: [2, 5, 9, 14, 21, 30, 41, 58], target: 21 },
  extraInputs: [{ nums: [7], target: 7 }, { nums: [7], target: 3 }, { nums: [1, 4], target: 4 }],
  makeInput() {
    const n = 7 + Math.floor(Math.random() * 2);
    let x = Math.floor(Math.random() * 5);
    const nums = Array.from({ length: n }, () => (x += 1 + Math.floor(Math.random() * 8)));
    const target = Math.random() < 0.7 ? nums[Math.floor(Math.random() * n)] : nums[Math.floor(Math.random() * n)] + 1;
    return { nums, target };
  },
  expected({ nums, target }) {
    return nums.indexOf(target);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  auto ref = [](const vector<int>& a, int t) { for (int i = 0; i < (int)a.size(); ++i) if (a[i] == t) return i; return -1; };',
    '  vector<pair<vector<int>, int>> fixed = {{{}, 1}, {{4}, 4}, {{4}, 5}, {{1, 2}, 1}, {{1, 2}, 2}, {{1, 3}, 2}, {{-9, -4, 0, 6}, -9}, {{-9, -4, 0, 6}, 6}, {{2147483646, 2147483647}, 2147483647}};',
    '  for (auto& f : fixed) if (searchSorted(f.first, f.second) != ref(f.first, f.second)) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    set<int> s;',
    '    int n = rand() % 40;',
    '    for (int i = 0; i < n; ++i) s.insert(rand() % 100 - 50);',
    '    vector<int> a(s.begin(), s.end());',
    '    for (int x = -52; x <= 52; ++x) if (searchSorted(a, x) != ref(a, x)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'If things are in order, one look can rule out half of them.',
    uses: [
      { title: 'A printed dictionary', detail: 'You open it in the middle, see whether your word comes earlier or later, and never look at the other half again.' },
      { title: 'Finding when it broke', detail: 'If version $1$ worked and version $1{,}000$ does not, test the middle one. About ten tests find the version that broke it.' }
    ]
  },
  story: {
    title: 'The part that can still hold it',
    text: 'Everything here rests on one sentence that stays true all the time: if the target is in the list at all, it is between `low` and `high`. Each look makes that part about half as long, and the sentence is still true afterwards. When the part is empty, the sentence tells you that the target is nowhere.'
  },
  guessFirst: {
    question: 'A sorted list has a million numbers. How many of them does binary search look at, at most, to find one?',
    choices: ['About $1{,}000$', 'About $500{,}000$', 'About $20$'],
    correctIndex: 2,
    explanation: 'Halving a million again and again gets down to $1$ after about $20$ steps, because $2^{20}$ is a little more than a million.'
  },
  onlyOneNote: 'Looking at the numbers one by one is "Linear Search". Once the list is sorted, halving is the method to learn, and all other binary searches are small changes to it.',
  approaches: [
    {
      id: 'halving',
      name: 'Halve the search area',
      wasteful: null,
      idea: 'Look at the middle number. If it is the target, you are done. If it is too small, drop it and everything to its left. If it is too big, drop it and everything to its right.',
      hasCallStack: false,
      pseudo: [
        'low = 0',
        'high = length of nums - 1',
        'while low <= high:',
        '  mid = low + (high - low) / 2',
        '  if nums[mid] == target:',
        '    return mid',
        '  if nums[mid] < target:',
        '    low = mid + 1',
        '  else:',
        '    high = mid - 1',
        'return -1'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int searchSorted(const vector<int>& nums, int target) {',
        '    int low = 0;',
        '    int high = static_cast<int>(nums.size()) - 1;',
        '    while (low <= high) {',
        '        int mid = low + (high - low) / 2;',
        '        if (nums[mid] == target) {',
        '            return mid;',
        '        }',
        '        if (nums[mid] < target) {',
        '            low = mid + 1;',
        '        } else {',
        '            high = mid - 1;',
        '        }',
        '    }',
        '    return -1;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Someone thinks of a number from $1$ to $100$ and says "higher" or "lower" to each guess. What is your first guess?',
          answer: 'About $50$. Whatever the answer is, half of the numbers are gone.',
          choices: [
            { text: 'About $50$', why: 'Both answers rule out half.', right: true },
            { text: '$1$', why: '"Higher" would rule out just one number.' },
            { text: 'A random number', why: 'It may be close to an end, and then you may learn very little.' }
          ],
          code: ['look at the middle and drop the half that cannot hold the target'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'After one look, a smaller sorted part is left. What do you do with it?',
          answer: 'The same again: look at its middle and drop half of it.',
          choices: [
            { text: 'The same again on the smaller part', why: 'A part of a sorted list is sorted as well.', right: true },
            { text: 'Look at its numbers one by one', why: 'You would give up the halving after a single step.' },
            { text: 'Go back to the whole list', why: 'The dropped half cannot hold the target.' }
          ],
          code: ['repeat while there is a part left:', '  look at its middle', '  drop half of it'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The part runs from position $4$ to position $7$. Which position do you look at?',
          answer: '$4 + (7 - 4) / 2 = 4 + 1 = 5$, since whole-number division drops the half.',
          choices: [
            { text: '$5$', why: '$3 / 2$ gives $1$, and $4 + 1$ is $5$.', right: true },
            { text: '$3$', why: 'That is half of $7$ and lies outside the part.' },
            { text: '$1$', why: 'That is only the distance from `low`. It has to be added to `low`.' }
          ],
          code: ['repeat while there is a part left:', '  mid = low + (high - low) / 2', '  compare nums[mid] with target', '  drop half of the part'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How do you write down which part can still hold the target?',
          answer: 'With its first position `low` and its last position `high`.',
          choices: [
            { text: 'Its first and last positions', why: 'Everything in between is still possible, everything outside is ruled out.', right: true },
            { text: 'A copy of the part', why: 'Copying takes longer than the whole search.' },
            { text: 'A mark on every number', why: 'Two positions say the same thing.' }
          ],
          code: ['low = 0', 'high = length of nums - 1', 'repeat while there is a part left:', '  mid = low + (high - low) / 2', '  compare nums[mid] with target', '  drop half of the part'],
          added: [0, 1]
        },
        {
          label: '5. The decision (condition)',
          question: 'The middle number is $14$ and you want $30$. Which numbers can you drop?',
          answer: '$14$ and everything to its left. They are all at most $14$. So `low` becomes `mid + 1`.',
          choices: [
            { text: 'The $14$ and everything to its left', why: 'They are all smaller than $30$.', right: true },
            { text: 'Everything to its right', why: 'That is where the larger numbers are.' },
            { text: 'Everything to its left, but not the $14$', why: 'You have just seen that $14$ is not $30$. Keeping it can make the loop run for ever.' }
          ],
          code: ['low = 0', 'high = length of nums - 1', 'repeat while there is a part left:', '  mid = low + (high - low) / 2', '  if nums[mid] == target:', '    return mid', '  if nums[mid] < target:', '    low = mid + 1', '  else:', '    high = mid - 1'],
          added: [4, 5, 6, 7, 8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: '`low` and `high` are both $3$. Is there still something to look at?',
          answer: 'There is: position $3$. So the loop runs while `low <= high`, and stops only when `low` has passed `high`.',
          choices: [
            { text: 'One number is left, so keep going', why: 'With `low < high` the last number would never be checked.', right: true },
            { text: 'The part is empty, so stop', why: 'It is empty only when `low` is larger than `high`.' },
            { text: 'Return $3$', why: 'You have not looked at it yet.' }
          ],
          code: ['low = 0', 'high = length of nums - 1', 'while low <= high:', '  mid = low + (high - low) / 2', '  if nums[mid] == target:', '    return mid', '  if nums[mid] < target:', '    low = mid + 1', '  else:', '    high = mid - 1', 'return -1'],
          added: [2, 10]
        }
      ],
      generateSteps({ nums, target }) {
        const items = nums.map((val, id) => ({ id, val }));
        const n = nums.length;
        const steps = [];
        let low = 0;
        let high = n - 1;
        const out = () => items.map((_, i) => i).filter((i) => i < low || i > high);
        const push = (o) => steps.push({ items: items.map((it) => ({ ...it })), sorted: out(), ...(low <= high ? { range: [low, high] } : {}), ...o });
        push({ say: `Look for ${target}. It could be anywhere.`, vars: { target, low, high }, pseudoLine: [0, 1], cppLine: [4, 5] });
        let asks = 0;
        let looks = 0;
        while (low <= high) {
          const mid = low + Math.floor((high - low) / 2);
          const v = nums[mid];
          looks++;
          const pointers = low === high ? { 'low, high': low } : { low, high };
          if (asks < 3) {
            asks++;
            push({
              say: `The middle of positions ${low} to ${high} is position ${mid}. It holds ${v}.`,
              ask: {
                q: `You want ${target} and the middle holds ${v}. What now?`,
                choices: [
                  { text: `Return position ${mid}`, why: v === target ? 'This is the number you want.' : `${v} is not ${target}.`, right: v === target },
                  { text: `Drop ${v} and everything to its left`, why: v < target ? `They are all smaller than ${target}.` : v === target ? 'You have found it already.' : `${target} is smaller than ${v}, so it could be there.`, right: v < target },
                  { text: `Drop ${v} and everything to its right`, why: v > target ? `They are all larger than ${target}.` : v === target ? 'You have found it already.' : `${target} is larger than ${v}, so it could be there.`, right: v > target }
                ]
              },
              vars: { target, low, high, mid }, pseudoLine: 3, cppLine: 7, active: [mid], pointers, special: { [mid]: 'mid' }
            });
          }
          if (v === target) {
            push({ say: `${v} is the target. Return position ${mid}, after ${looks} look${looks === 1 ? '' : 's'}.`, vars: { target, low, high, mid }, pseudoLine: [4, 5], cppLine: [8, 9], found: [mid], compare: [mid], pointers, special: { [mid]: 'mid' }, result: mid });
            return steps;
          }
          if (v < target) {
            low = mid + 1;
            push({ say: `${v} is too small. Drop it and everything to its left. low becomes ${low}.`, vars: { target, low, high, mid }, pseudoLine: [6, 7], cppLine: [11, 12], compare: [mid], ...(low < n ? { pointers: { low } } : {}) });
          } else {
            high = mid - 1;
            push({ say: `${v} is too big. Drop it and everything to its right. high becomes ${high}.`, vars: { target, low, high, mid }, pseudoLine: [8, 9], cppLine: [13, 14], compare: [mid], ...(high >= 0 ? { pointers: { high } } : {}) });
          }
        }
        push({ say: `low has passed high, so no position is left. ${target} is not in the list. Return -1.`, vars: { target, low, high }, pseudoLine: 10, cppLine: 17, result: -1 });
        return steps;
      }
    }
  ],
  slips: [
    'Writing `low = mid`. When two numbers are left, `mid` can equal `low` and the loop never ends.',
    'Writing `while low < high`, which skips the last remaining number.',
    'Writing `(low + high) / 2`. In C++ the sum can go over the limit of an `int` for a very long list.'
  ],
  quiz: [
    {
      q: 'You search for $6$ in [1, 3, 5, 7, 9]. Which numbers are looked at, in order?',
      choices: [
        { text: '$5$, $7$', why: 'The middle is 5, which is too small. The part [7, 9] has 7 as its middle, which is too big, and nothing is left.', right: true },
        { text: '$5$, $9$', why: 'The middle of positions 3 and 4 is position 3, which holds 7.' },
        { text: '$1$, $3$, $5$, $7$', why: 'That is looking one by one.' }
      ]
    },
    {
      q: 'The list is not sorted. What does binary search do?',
      choices: [
        { text: 'It may say $-1$ although the number is there', why: 'It drops halves based on an order that does not exist.', right: true },
        { text: 'It works, only slower', why: 'It can throw away the half with the target.' },
        { text: 'It sorts the list first', why: 'Nothing in the code changes the list.' }
      ]
    },
    {
      q: 'A list has $16$ numbers and another has $32$. How many more looks can the longer one need?',
      choices: [
        { text: 'One more', why: 'The first look halves 32, and what is left is no longer than 16.', right: true },
        { text: 'Twice as many', why: 'Doubling the list adds one halving, no more.' },
        { text: 'Sixteen more', why: 'That would be so if you looked at every number.' }
      ]
    }
  ],
  cost: {
    time: '$O(\\log n)$',
    timeExplain: 'Each look halves the part that is left. A million numbers need about $20$ looks, and a billion about $30$.',
    space: '$O(1)$',
    spaceExplain: 'Only the three positions `low`, `high` and `mid`.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/search-x-in-sorted-array',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search/binary-search-algorithm'
  }
};
