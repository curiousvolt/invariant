const show = (part) => (part.length ? part.join(' ') : '–');
const digits = (x, n) => Array.from({ length: n }, (_, k) => (x >> (n - 1 - k)) & 1).join('');

export default {
  slug: 'power-set-bit-manipulation',
  topic: 'bit-manipulation',
  title: 'Power Set Bit Manipulation',
  summary: 'A list holds different numbers. Give all its subsets, from the empty one up to the whole list. Do it without recursion, only by counting.',
  defaultInput: { nums: [4, 7, 9] },
  extraInputs: [{ nums: [0] }, { nums: [1, 2] }, { nums: [4, -1] }, { nums: [5, 9, 7] }],
  makeInput() {
    const nums = [];
    while (nums.length < 3) {
      const x = Math.floor(Math.random() * 10);
      if (!nums.includes(x)) nums.push(x);
    }
    return { nums };
  },
  expected({ nums }) {
    // start with the empty subset; each number doubles the list
    return nums.reduce((all, x) => [...all, ...all.map((part) => [...part, x])], [[]]);
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  auto check = [](vector<int> v) {',
    '    vector<vector<int>> got = powerSet(v);',
    '    if (got.size() != (size_t(1) << v.size())) return false;',
    '    set<vector<int>> seen;',
    '    for (auto part : got) {',
    '      sort(part.begin(), part.end());',
    '      if (adjacent_find(part.begin(), part.end()) != part.end()) return false;',
    '      for (int x : part) if (count(v.begin(), v.end(), x) == 0) return false;',
    '      if (!seen.insert(part).second) return false;',
    '    }',
    '    return true;',
    '  };',
    '  if (!check({1, 2, 3}) || !check({0}) || !check({})) return 1;',
    '  for (int t = 0; t < 60; ++t) {',
    '    vector<int> all;',
    '    for (int x = -10; x <= 10; ++x) all.push_back(x);',
    '    for (size_t i = all.size() - 1; i > 0; --i) swap(all[i], all[rand() % (i + 1)]);',
    '    all.resize(1 + rand() % 9);',
    '    if (!check(all)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A computer already writes every number as a row of yes and no. So counting is the same as going through all selections.',
    uses: [
      { title: 'A selection in one number', detail: 'Programs often store a set of options as a single number, one bit for each option.' },
      { title: 'Small tasks, tried completely', detail: 'With up to about $20$ things you can test every selection with two short loops.' }
    ]
  },
  story: {
    title: 'A row of light switches',
    text: 'Each number of the list gets a light switch. On means "taken", off means "left out". A row of three switches can stand in $8$ ways: all off, only the first on, and so on up to all on. If you write on as $1$ and off as $0$, these are just the numbers from $0$ to $7$ in binary. So count from $0$ to $7$, and read the switches each time.'
  },
  guessFirst: {
    question: 'In binary, $5$ is $101$. The lowest bit stands on the right and belongs to place $0$. Which places are taken?',
    choices: ['Only place $5$', 'The places $1$ and $2$', 'The places $0$ and $2$'],
    correctIndex: 2,
    explanation: 'The $1$s stand at bit $0$ and bit $2$. Bit $1$ is $0$, so place $1$ is left out.'
  },
  onlyOneNote: 'The other way is recursion: take each number or leave it. The lesson "Power Set" shows it. It does the same work, and is easier to change when some selections can be ruled out early.',
  approaches: [
    {
      id: 'count-in-binary',
      name: 'Count from 0 to 2^n - 1',
      wasteful: null,
      idea: 'Each number `pick` from $0$ to $2^n - 1$ stands for one subset. Bit `i` of it says whether `nums[i]` is taken. Read bit `i` by moving it to the right end and looking at the last bit.',
      hasCallStack: false,
      pseudo: [
        'n = length of nums',
        'out = empty list',
        'for pick from 0 to (1 << n) - 1:',
        '  part = empty list',
        '  for i from 0 to n - 1:',
        '    if (pick >> i) & 1 == 1:',
        '      append nums[i] to part',
        '  append part to out',
        'return out'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<vector<int>> powerSet(vector<int> nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    vector<vector<int>> out;',
        '    for (int pick = 0; pick < (1 << n); ++pick) {',
        '        vector<int> part;',
        '        for (int i = 0; i < n; ++i) {',
        '            if (((pick >> i) & 1) == 1) {',
        '                part.push_back(nums[i]);',
        '            }',
        '        }',
        '        out.push_back(part);',
        '    }',
        '    return out;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does one subset look like as a row of yes and no?',
          answer: 'One answer for each number of the list: taken or not.',
          choices: [
            { text: 'One yes or no for each number of the list', why: 'Written as $1$ and $0$, this is a number in binary.', right: true },
            { text: 'One yes or no for the whole list', why: 'That gives only two subsets.' },
            { text: 'The numbers themselves in binary', why: 'It is about whether they are taken, not about their size.' }
          ],
          code: ['go through all rows of yes and no, one for each subset'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'The list has $n$ numbers. From where to where do you count?',
          answer: 'From $0$, which means nothing is taken, to $2^n - 1$, which means all are taken.',
          choices: [
            { text: 'From $0$ to $2^n - 1$', why: 'Those are exactly all rows of $n$ bits.', right: true },
            { text: 'From $1$ to $n$', why: 'There are $2^n$ subsets, not $n$.' },
            { text: 'From $0$ to $2^n$', why: '$2^n$ needs one bit more than there are numbers.' }
          ],
          code: ['for pick from 0 to (1 << n) - 1:', '  build the subset that pick stands for', '  append it to out'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you build the subset for one `pick`?',
          answer: 'Go through all places of the list, and take a number if its bit is $1$.',
          choices: [
            { text: 'Look at the bit of each place', why: 'Bit `i` belongs to `nums[i]`.', right: true },
            { text: 'Take the number at place `pick`', why: '`pick` is a whole selection, not a place.' },
            { text: 'Take the first `pick` numbers', why: 'Then a gap could never appear.' }
          ],
          code: ['for pick from 0 to (1 << n) - 1:', '  part = empty list', '  for i from 0 to n - 1:', '    if bit i of pick is 1: append nums[i] to part', '  append part to out'],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does `1 << n` mean?',
          answer: 'A $1$ moved to the left by $n$ places. That is $2^n$.',
          choices: [
            { text: '$2^n$', why: 'Each place to the left doubles the value.', right: true },
            { text: '$n + 1$', why: 'Moving a bit is not adding.' },
            { text: 'Whether $1$ is much smaller than $n$', why: '`<<` moves bits. It compares nothing.' }
          ],
          code: ['n = length of nums', 'out = empty list', 'for pick from 0 to (1 << n) - 1:', '  part = empty list', '  for i from 0 to n - 1:', '    if bit i of pick is 1: append nums[i] to part', '  append part to out', 'return out'],
          added: [0, 1, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'How do you read bit `i` of `pick`?',
          answer: 'Move all bits to the right by `i` places, then look at the last one: `(pick >> i) & 1`.',
          choices: [
            { text: '`(pick >> i) & 1`', why: '`& 1` keeps only the last bit.', right: true },
            { text: '`pick & i`', why: 'That compares the bits of two numbers and does not look at one bit.' },
            { text: '`pick >> i`', why: 'The higher bits are still there.' }
          ],
          code: ['n = length of nums', 'out = empty list', 'for pick from 0 to (1 << n) - 1:', '  part = empty list', '  for i from 0 to n - 1:', '    if (pick >> i) & 1 == 1:', '      append nums[i] to part', '  append part to out', 'return out'],
          added: [5, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'In C++, why must there be brackets around the whole `(pick >> i) & 1` before you compare it?',
          answer: 'In C++ `==` binds more tightly than `&`. Without brackets, `1 == 1` would be worked out first.',
          choices: [
            { text: 'Because `==` is worked out before `&`', why: 'Brackets make the order clear.', right: true },
            { text: 'They are only for looks', why: 'Without the outer ones the code means something else.' },
            { text: 'Because `pick` may be negative', why: '`pick` counts up from $0$.' }
          ],
          code: ['n = length of nums', 'out = empty list', 'for pick from 0 to (1 << n) - 1:', '  part = empty list', '  for i from 0 to n - 1:', '    if (pick >> i) & 1 == 1:', '      append nums[i] to part', '  append part to out', 'return out'],
          added: [5]
        }
      ],
      generateSteps({ nums }) {
        const n = nums.length;
        const items = nums.map((val, id) => ({ id, val }));
        const out = [];
        const steps = [];
        let asks = 0;
        const bitsRow = (pick) => ({ label: 'bit of pick', items: nums.map((_, i) => ({ id: `b${i}`, val: pick === null ? '·' : (pick >> i) & 1 })), active: pick === null ? [] : nums.map((_, i) => i).filter((i) => (pick >> i) & 1) });
        const outRow = (fresh) => ({ label: 'out', items: out.map((p, k) => ({ id: `o${k}`, val: show(p) })), active: fresh ? [out.length - 1] : [] });
        push({ say: `${n} number${n === 1 ? '' : 's'} give 2^${n} = ${2 ** n} subsets. Bit 0 belongs to place 0, and so on.`, vars: { n, subsets: 2 ** n }, pseudoLine: [0, 1], cppLine: [3, 4, 5] }, null);
        function push(o, pick, fresh) {
          steps.push({ items, active: pick === null ? [] : bitsRow(pick).active, trays: [bitsRow(pick), outRow(fresh)], ...o });
        }
        for (let pick = 0; pick < 2 ** n; pick++) {
          const part = nums.filter((_, i) => (pick >> i) & 1);
          if (n > 1 && asks < 3 && [1, 3, 6].includes(pick)) {
            asks++;
            const other = nums.filter((_, i) => !((pick >> i) & 1));
            const third = nums.filter((_, i) => ((pick + 1) >> i) & 1);
            const wrong = [[show(other), 'Those are the numbers whose bit is 0.'], [show(third), 'That is the subset of the next number.'], [show(nums), 'A bit of pick is 0, so not all are taken.'], ['–', 'Some bits of pick are 1.']];
            const seen = new Set([show(part)]);
            steps.push({
              items, active: [], trays: [bitsRow(null), outRow(false)],
              say: `pick is ${pick}. In binary that is ${digits(pick, n)}, with bit 0 on the right.`,
              ask: { q: `pick = ${pick}, in binary ${digits(pick, n)}. Which numbers of the list are taken?`, choices: [
                { text: show(part), why: `The 1s stand at place${part.length === 1 ? '' : 's'} ${bitsRow(pick).active.join(' and ')}.`, right: true },
                ...wrong.filter(([text]) => !seen.has(text) && seen.add(text)).slice(0, 2).map(([text, why]) => ({ text, why }))
              ] },
              vars: { n, pick }, pseudoLine: [2, 3], cppLine: [6, 7]
            });
          }
          out.push(part);
          push({ say: `pick = ${pick}, binary ${digits(pick, n)}: ${part.length ? `take ${part.join(', ')}` : 'take nothing'}.`, vars: { n, pick }, pseudoLine: part.length ? [2, 3, 4, 5, 6, 7] : [2, 3, 4, 5, 7], cppLine: part.length ? [6, 7, 8, 9, 10, 13] : [6, 7, 8, 9, 13] }, pick, true);
        }
        push({ say: `All ${out.length} subsets are there.`, vars: { n, subsets: out.length }, pseudoLine: 8, cppLine: 15, result: out.map((p) => [...p]) }, null);
        return steps;
      }
    }
  ],
  slips: [
    'Counting up to `n` and not up to $2^n - 1$.',
    'Leaving out the brackets around `(pick >> i) & 1`.',
    'Using `1 << n` with $n \\ge 31$ in an `int`. The result does not fit.'
  ],
  quiz: [
    {
      q: 'The list is $[a, b, c, d]$. Which subset does `pick` $= 9$ stand for?',
      choices: [
        { text: '$\\{a, d\\}$', why: '$9 = 8 + 1$, so bits $0$ and $3$ are set.', right: true },
        { text: '$\\{b, c\\}$', why: 'That is $2 + 4 = 6$.' },
        { text: '$\\{a, b, c, d\\}$', why: 'That is $15$.' }
      ]
    },
    {
      q: 'Which `pick` stands for the whole list of $n$ numbers?',
      choices: [
        { text: '$2^n - 1$', why: 'All $n$ bits are $1$.', right: true },
        { text: '$2^n$', why: 'That is a single $1$, one place too far to the left.' },
        { text: '$n$', why: 'For $n = 4$ that would be binary $100$, only one number.' }
      ]
    },
    {
      q: 'How do you find out how many numbers a subset has, only from `pick`?',
      choices: [
        { text: 'Count the $1$s in its binary form', why: 'Each $1$ is one number that is taken.', right: true },
        { text: 'Take `pick` itself', why: '$8$ stands for a subset with a single number.' },
        { text: 'Halve `pick`', why: 'That only drops the last bit.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot 2^n)$',
    timeExplain: 'For each of the $2^n$ values of `pick`, all $n$ bits are read.',
    space: '$O(n)$',
    spaceExplain: 'Only the current subset is held besides the answer.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/power-set-bit-manipulation',
    blog: null
  }
};
