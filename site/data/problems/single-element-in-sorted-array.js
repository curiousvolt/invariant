const tiles = (list) => list.map((val, id) => ({ id, val }));

export default {
  slug: 'single-element-in-sorted-array',
  topic: 'binary-search',
  title: 'Single Element in a Sorted Array',
  summary: 'A list is sorted, and every number in it stands there exactly twice, except one that stands there once. Find this single number.',
  defaultInput: { nums: [1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6] },
  extraInputs: [{ nums: [7] }, { nums: [1, 2, 2] }, { nums: [1, 1, 2] }],
  makeInput() {
    const pairs = 2 + Math.floor(Math.random() * 4);
    let v = 0;
    const list = Array.from({ length: pairs + 1 }, () => (v += 1 + Math.floor(Math.random() * 3)));
    const single = list[Math.floor(Math.random() * list.length)];
    return { nums: list.flatMap((x) => (x === single ? [x] : [x, x])) };
  },
  expected({ nums }) {
    return nums.reduce((a, b) => a ^ b, 0);
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    int pairs = rand() % 8, v = -5, at = rand() % (pairs + 1), want = 0;',
    '    vector<int> a;',
    '    for (int i = 0; i <= pairs; ++i) {',
    '      v += 1 + rand() % 3;',
    '      a.push_back(v);',
    '      if (i == at) want = v;',
    '      else a.push_back(v);',
    '    }',
    '    if (singleNumber(a) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'One sock without a partner spoils the pattern of a whole drawer. From the pattern alone you can tell where it lies.',
    uses: [
      { title: 'Finding a fault in a pattern', detail: 'Up to the fault everything is regular, after it everything is shifted. Halving finds the place.' },
      { title: 'Checking records in pairs', detail: 'Each door opening should have a closing. The first pair that does not match shows the missing entry.' }
    ]
  },
  story: {
    title: 'The single number shifts the pairs',
    text: 'Count the places from $0$. Without a single number, each pair begins at an even place: $0$ and $1$, $2$ and $3$, and so on. That holds before the single number too. Behind it, everything is moved by one, and pairs begin at odd places. So look at an even place in the middle. If its partner stands right behind it, all is in order up to here, and the single number comes later. If not, it is here or earlier.'
  },
  guessFirst: {
    question: 'The places $6$ and $7$ hold the same number. Where is the single number?',
    choices: ['Before place $6$', 'After place $7$', 'At place $6$'],
    correctIndex: 1,
    explanation: 'The pair begins at an even place, so nothing has been shifted yet. The single number comes later.'
  },
  onlyOneNote: 'Joining all numbers with XOR also finds the answer, but it reads the whole list. The order of the list allows halving, and that is the point here.',
  approaches: [
    {
      id: 'even-places',
      name: 'Look at even places',
      wasteful: null,
      idea: 'Halve the list, but always look at an even place. If the next place holds the same number, go on behind this pair. Otherwise keep the part up to here.',
      hasCallStack: false,
      pseudo: [
        'procedure singleNumber(nums):',
        '  low = 0',
        '  high = length of nums - 1',
        '  while low < high:',
        '    mid = (low + high) // 2',
        '    if mid mod 2 == 1:',
        '      mid = mid - 1',
        '    if nums[mid] == nums[mid + 1]:',
        '      low = mid + 2',
        '    else:',
        '      high = mid',
        '  return nums[low]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int singleNumber(const vector<int>& nums) {',
        '    int low = 0;',
        '    int high = (int)nums.size() - 1;',
        '    while (low < high) {',
        '        int mid = low + (high - low) / 2;',
        '        if (mid % 2 == 1) {',
        '            mid--;',
        '        }',
        '        if (nums[mid] == nums[mid + 1]) {',
        '            low = mid + 2;',
        '        } else {',
        '            high = mid;',
        '        }',
        '    }',
        '    return nums[low];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'At which places do the pairs begin before the single number, and at which behind it?',
          answer: 'Before it at even places, behind it at odd places.',
          choices: [
            { text: 'Even before it, odd behind it', why: 'One extra number moves everything behind it by one place.', right: true },
            { text: 'Even everywhere', why: 'That is so only in a list without a single number.' },
            { text: 'Odd before it, even behind it', why: 'The first pair begins at place $0$, which is even.' }
          ],
          code: ['before the single number, pairs begin at even places; behind it, at odd places'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Look at a place in the middle and keep the part that holds the single number.',
          choices: [
            { text: 'Halve until one number is left', why: 'The number that is left is the single one.', right: true },
            { text: 'Compare each number with the next', why: 'That takes about $n / 2$ steps.' },
            { text: 'Remove one pair after the other', why: 'Removing takes time, and halving needs none of it.' }
          ],
          code: ['while more than one number is left:', '  look at the middle and keep the part with the single number'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You look at an even place, and the next place holds the same number. What follows?',
          answer: 'Up to here nothing is shifted. The single number comes behind this pair.',
          choices: [
            { text: 'Go on behind the pair', why: 'Both numbers of the pair and all before them are out.', right: true },
            { text: 'Go on before the pair', why: 'A single number before it would have shifted the pair to an odd place.' },
            { text: 'The pair holds the single number', why: 'The single number has no partner.' }
          ],
          code: ['while more than one number is left:', '  look at an even place in the middle', '  same number behind it: go on behind this pair', '  otherwise: keep the part up to here'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'The middle is an odd place. What do you do?',
          answer: 'Take one step back to the even place before it.',
          choices: [
            { text: '`mid = mid - 1`', why: 'Then you always test the place where a pair should begin.', right: true },
            { text: 'Skip this round', why: 'Then nothing would change, and the loop would never end.' },
            { text: '`mid = mid / 2`', why: 'That leads to a completely different place.' }
          ],
          code: ['  low = 0', '  high = length of nums - 1', '  while low < high:', '    mid = (low + high) // 2', '    if mid mod 2 == 1:', '      mid = mid - 1', '    same number behind mid: low = mid + 2, otherwise high = mid'],
          added: [0, 1, 3, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'The number at the even place differs from the next. Why is it `high = mid` and not `mid - 1`?',
          answer: 'The number at `mid` may be the single one.',
          choices: [
            { text: 'Because `mid` itself may be the answer', why: 'It has no partner behind it, and the one before it belongs to another pair or is part of a shifted one.', right: true },
            { text: 'Because `mid` has to stay even', why: 'It is made even in every round anyway.' },
            { text: 'Because otherwise `high` could become negative', why: 'That would be a second reason at place $0$, but even elsewhere the answer could be lost.' }
          ],
          code: ['procedure singleNumber(nums):', '  low = 0', '  high = length of nums - 1', '  while low < high:', '    mid = (low + high) // 2', '    if mid mod 2 == 1:', '      mid = mid - 1', '    if nums[mid] == nums[mid + 1]:', '      low = mid + 2', '    else:', '      high = mid', '  return nums[low]'],
          added: [7, 8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Can `nums[mid + 1]` lie outside the list?',
          answer: 'It cannot. In the loop, `mid` is always smaller than `high`.',
          choices: [
            { text: 'It is always inside', why: 'With `low < high`, the middle rounded down lies before `high`.', right: true },
            { text: 'It is outside when the single number is the last', why: 'Then `low` reaches it and the loop ends first.' },
            { text: 'It is outside in a list with one number', why: 'Then the loop does not run at all.' }
          ],
          code: ['procedure singleNumber(nums):', '  low = 0', '  high = length of nums - 1', '  while low < high:', '    mid = (low + high) // 2', '    if mid mod 2 == 1:', '      mid = mid - 1', '    if nums[mid] == nums[mid + 1]:', '      low = mid + 2', '    else:', '      high = mid', '  return nums[low]'],
          added: [3, 11]
        }
      ],
      generateSteps({ nums }) {
        const steps = [];
        let low = 0;
        let high = nums.length - 1;
        let asks = 0;
        const push = (mid, o) => steps.push({
          items: tiles(nums),
          range: [low, high],
          pointers: low === high ? { 'low, high': low } : { low, high },
          ...(mid < 0 ? {} : { active: [mid, mid + 1], special: { [mid]: 'mid' } }),
          vars: { low, high },
          ...o
        });
        push(-1, { say: `One of the ${nums.length} numbers has no partner.`, pseudoLine: [1, 2], cppLine: [4, 5] });
        while (low < high) {
          let mid = Math.floor((low + high) / 2);
          const odd = mid % 2 === 1;
          if (odd) mid--;
          const [v, w] = [nums[mid], nums[mid + 1]];
          const o = { say: `${odd ? `The middle ${mid + 1} is odd, so step back to` : 'The middle is'} place ${mid}. It holds ${v}, and the next place holds ${w}.`, pseudoLine: odd ? [4, 5, 6] : [4, 5], cppLine: odd ? [7, 8, 9] : [7, 8] };
          if (asks < 3) {
            asks++;
            o.ask = {
              q: `Place ${mid} holds ${v} and place ${mid + 1} holds ${w}. Where is the single number?`,
              choices: [
                { text: `Behind place ${mid + 1}`, why: v === w ? 'The pair begins at an even place, so nothing is shifted yet.' : `${v} has no partner behind it, so the pattern is broken already.`, right: v === w },
                { text: `At place ${mid} or before it`, why: v === w ? 'Then this pair would begin at an odd place.' : 'The pattern is broken here, so the single number is here or earlier.', right: v !== w },
                { text: 'It can still be anywhere', why: 'The pair, or its absence, tells you the side.' }
              ].sort((a, b) => (b.right ? 1 : 0) - (a.right ? 1 : 0))
            };
          }
          push(mid, o);
          if (v === w) low = mid + 2;
          else high = mid;
          push(-1, { say: v === w ? `Two equal numbers from an even place on. Go on behind them, at place ${low}.` : `${v} and ${w} differ. Keep the part up to place ${high}.`, pseudoLine: v === w ? [7, 8] : [9, 10], cppLine: v === w ? [11, 12] : [13, 14] });
        }
        push(-1, { say: `One number is left: ${nums[low]}.`, pseudoLine: 11, cppLine: 17, found: [low], result: nums[low] });
        return steps;
      }
    }
  ],
  slips: [
    'Looking at an odd place without stepping back. Then equal neighbours mean the opposite.',
    'Setting `low = mid + 1`, which stops in the middle of a pair.',
    'Setting `high = mid - 1` and throwing the answer away.'
  ],
  quiz: [
    {
      q: 'The list is `3 3 5 5 6 8 8`. Which even place is the first where the next number differs?',
      choices: [
        { text: 'Place $4$', why: 'There stands the $6$, and behind it an $8$.', right: true },
        { text: 'Place $2$', why: 'Places $2$ and $3$ both hold $5$.' },
        { text: 'Place $5$', why: 'It is odd, and it holds an $8$ with its partner behind it.' }
      ]
    },
    {
      q: 'Why does the list always have an odd number of entries?',
      choices: [
        { text: 'Pairs give an even number, and one is added', why: 'So the last place is always even.', right: true },
        { text: 'Because the numbers are sorted', why: 'Sorting does not change how many there are.' },
        { text: 'It can also be even', why: 'With a single number left over, the count is always odd.' }
      ]
    },
    {
      q: 'The list is not sorted, but equal numbers still stand side by side, like `9 9 4 4 7 2 2`. Does the method still work?',
      choices: [
        { text: 'It does', why: 'Only the places of the pairs are used, never whether a number is larger.', right: true },
        { text: 'It does not, halving needs sorted numbers', why: 'Halving needs a clear answer for one side, and the pairs give it.' },
        { text: 'Only if the single number is the smallest', why: 'Its size plays no part.' }
      ]
    }
  ],
  cost: {
    time: '$O(\\log n)$',
    timeExplain: 'Each look removes about half of what is left.',
    space: '$O(1)$',
    spaceExplain: 'Two positions.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/single-element-in-sorted-array',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/single-element-in-a-sorted-array'
  }
};
