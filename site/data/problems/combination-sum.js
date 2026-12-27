const show = (part) => (part.length ? part.join(' ') : '–');
const row = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

export default {
  slug: 'combination-sum',
  topic: 'recursion',
  title: 'Combination Sum',
  summary: 'A list holds different positive numbers. Find all combinations with the sum `target`. Each number may be used as often as you like. The order within a combination does not matter, so $2 + 3$ and $3 + 2$ are the same.',
  defaultInput: { nums: [2, 3, 5], target: 7 },
  extraInputs: [{ nums: [2], target: 1 }, { nums: [3], target: 6 }, { nums: [4, 2], target: 6 }, { nums: [3, 4, 5], target: 8 }],
  makeInput() {
    const pool = [2, 3, 4, 5, 6, 7];
    const nums = [];
    while (nums.length < 3) nums.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    nums.sort((a, b) => a - b);
    return { nums, target: 5 + Math.floor(Math.random() * 3) };
  },
  expected({ nums, target }) {
    // try every possible count for each number, more of the first numbers first
    let rows = [[]];
    for (const x of nums) rows = rows.flatMap((r) => Array.from({ length: Math.floor(target / x) + 1 }, (_, k) => [...r, Math.floor(target / x) - k]));
    return rows.filter((r) => r.reduce((s, c, i) => s + c * nums[i], 0) === target).map((r) => r.flatMap((c, i) => Array(c).fill(nums[i])));
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  // number of ways from a table: each value in turn, used any number of times',
    '  auto ways = [](const vector<int>& v, int target) {',
    '    vector<int> table(target + 1, 0);',
    '    table[0] = 1;',
    '    for (int x : v) for (int s = x; s <= target; ++s) table[s] += table[s - x];',
    '    return table[target];',
    '  };',
    '  auto check = [&](vector<int> v, int target) {',
    '    vector<vector<int>> got = combinationSum(v, target);',
    '    if ((int)got.size() != ways(v, target)) return false;',
    '    set<vector<int>> seen;',
    '    for (auto part : got) {',
    '      sort(part.begin(), part.end());',
    '      int sum = 0;',
    '      for (int x : part) { sum += x; if (count(v.begin(), v.end(), x) == 0) return false; }',
    '      if (sum != target || !seen.insert(part).second) return false;',
    '    }',
    '    return true;',
    '  };',
    '  if (!check({2, 3, 5, 4}, 7) || !check({2}, 1) || !check({7}, 21) || combinationSum({2, 3, 5, 4}, 7).size() != 3) return 1;',
    '  for (int t = 0; t < 150; ++t) {',
    '    vector<int> all;',
    '    for (int x = 2; x <= 12; ++x) all.push_back(x);',
    '    for (size_t i = all.size() - 1; i > 0; --i) swap(all[i], all[rand() % (i + 1)]);',
    '    all.resize(1 + rand() % 5);',
    '    if (!check(all, 1 + rand() % 25)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: '"Take it and stay" or "go on to the next one": with these two moves, repetition comes for free and duplicates never appear.',
    uses: [
      { title: 'Making up an amount', detail: 'In which ways can a letter get exactly the right postage from a few kinds of stamps?' },
      { title: 'Cutting to size', detail: 'Which mixes of standard lengths fill a wall exactly, with nothing left over?' }
    ]
  },
  story: {
    title: 'Stamps from a few boxes',
    text: 'In front of you are boxes, each full of stamps of one value. You go from box to box and never back. At a box you have two choices: take one stamp and stay here, since you may want another, or leave this box for good. When the postage is exactly reached, write down the stamps. Because you never go back, you never write down the same mix twice.'
  },
  guessFirst: {
    question: 'With the numbers $2$ and $3$, how many combinations have the sum $6$?',
    choices: ['$2$', '$1$', '$3$'],
    correctIndex: 0,
    explanation: '$2 + 2 + 2$ and $3 + 3$. A mix of both cannot make $6$.'
  },
  onlyOneNote: 'If only the number of combinations is asked, a table is much faster: that is "Coin Change II". Here all of them must be written down, so they have to be walked through.',
  approaches: [
    {
      id: 'stay-or-go',
      name: 'Take it and stay, or go on',
      wasteful: null,
      idea: 'A call stands at place `i` and knows how much is `left`. If the number fits, take it and stay at `i`. Then take it out again and go on to `i + 1`. When nothing is left, write down `path`.',
      hasCallStack: true,
      pseudo: [
        'procedure walk(i, left, path, nums, out):',
        '  if left == 0:',
        '    append list(path) to out',
        '    return',
        '  if i == length of nums:',
        '    return',
        '  if nums[i] <= left:',
        '    append nums[i] to path',
        '    walk(i, left - nums[i], path, nums, out)',
        '    path.pop_back()',
        '  walk(i + 1, left, path, nums, out)',
        'procedure combinationSum(nums, target):',
        '  out = empty list',
        '  path = empty list',
        '  walk(0, target, path, nums, out)',
        '  return out'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'void walk(int i, int left, vector<int>& path, vector<int>& nums, vector<vector<int>>& out) {',
        '    if (left == 0) {',
        '        out.push_back(path);',
        '        return;',
        '    }',
        '    if (i == static_cast<int>(nums.size())) {',
        '        return;',
        '    }',
        '    if (nums[i] <= left) {',
        '        path.push_back(nums[i]);',
        '        walk(i, left - nums[i], path, nums, out);',
        '        path.pop_back();',
        '    }',
        '    walk(i + 1, left, path, nums, out);',
        '}',
        '',
        'vector<vector<int>> combinationSum(vector<int> nums, int target) {',
        '    vector<vector<int>> out;',
        '    vector<int> path;',
        '    walk(0, target, path, nums, out);',
        '    return out;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How do you make sure that $2, 3$ and $3, 2$ are not both written down?',
          answer: 'Go through the numbers in one direction. After leaving a number, never use it again.',
          choices: [
            { text: 'Never go back to an earlier number', why: 'So each mix can be built in only one order.', right: true },
            { text: 'Compare each new combination with all others', why: 'It works, but costs a lot of time.' },
            { text: 'Use each number only once', why: 'Repetition is allowed.' }
          ],
          code: ['at each number: take it and stay, or leave it for good'],
          added: [0]
        },
        {
          label: '2. What repeats (recursive calls)',
          question: 'You took `nums[i]`. At which place does the next call begin?',
          answer: 'At `i` again, because the same number may be taken once more.',
          choices: [
            { text: 'At `i`', why: 'In "Power Set" it was `i + 1`. This is the only real difference.', right: true },
            { text: 'At `i + 1`', why: 'Then each number could be used only once.' },
            { text: 'At `0`', why: 'Then mixes would come up in several orders.' }
          ],
          code: ['walk(i, left):', '  take nums[i] and call walk(i, left - nums[i])', '  leave nums[i] and call walk(i + 1, left)'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The call with the number taken has come back. What must happen before you go on to the next number?',
          answer: 'Take the number out of `path` again.',
          choices: [
            { text: 'Take the number out of `path`', why: 'The second way is the one without it.', right: true },
            { text: 'Write down `path`', why: 'That happens only when nothing is left.' },
            { text: 'Set `left` back to `target`', why: '`left` belongs to this call and never changed.' }
          ],
          code: ['walk(i, left, path, nums, out):', '  append nums[i] to path', '  walk(i, left - nums[i], path, nums, out)', '  path.pop_back()', '  walk(i + 1, left, path, nums, out)'],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does the first call get?',
          answer: 'Place $0$, the whole `target` as the missing amount, and two empty lists.',
          choices: [
            { text: 'Place $0$ and the whole `target`', why: 'Nothing has been taken yet.', right: true },
            { text: 'Place $0$ and the amount $0$', why: 'Then it would be finished at once.' },
            { text: 'The last place and `target`', why: 'You go through the list from the front.' }
          ],
          code: ['procedure walk(i, left, path, nums, out):', '  append nums[i] to path', '  walk(i, left - nums[i], path, nums, out)', '  path.pop_back()', '  walk(i + 1, left, path, nums, out)', 'procedure combinationSum(nums, target):', '  out = empty list', '  path = empty list', '  walk(0, target, path, nums, out)', '  return out'],
          added: [0, 5, 6, 7, 8, 9]
        },
        {
          label: '5. The decision (base case)',
          question: '`left` is $0$. What do you do?',
          answer: 'Write down a copy of `path` and return. More numbers would only make the sum too large.',
          choices: [
            { text: 'Write down a copy of `path` and return', why: 'All numbers are positive, so nothing more can fit.', right: true },
            { text: 'Go on to the next number', why: 'Nothing is missing any more.' },
            { text: 'Return without writing anything', why: 'This is exactly the case you look for.' }
          ],
          code: ['procedure walk(i, left, path, nums, out):', '  if left == 0:', '    append list(path) to out', '    return', '  append nums[i] to path', '  walk(i, left - nums[i], path, nums, out)', '  path.pop_back()', '  walk(i + 1, left, path, nums, out)', 'procedure combinationSum(nums, target):', '  out = empty list', '  path = empty list', '  walk(0, target, path, nums, out)', '  return out'],
          added: [1, 2, 3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Which two dead ends must still be caught?',
          answer: 'No numbers are left, and a number that is larger than the missing amount.',
          choices: [
            { text: 'The end of the list, and a number that is too large', why: 'In both cases this way leads nowhere.', right: true },
            { text: 'An empty `path`, and a full `path`', why: '`path` may be empty, and it has no fixed size.' },
            { text: 'An odd and an even `target`', why: 'That makes no difference.' }
          ],
          code: ['procedure walk(i, left, path, nums, out):', '  if left == 0:', '    append list(path) to out', '    return', '  if i == length of nums:', '    return', '  if nums[i] <= left:', '    append nums[i] to path', '    walk(i, left - nums[i], path, nums, out)', '    path.pop_back()', '  walk(i + 1, left, path, nums, out)', 'procedure combinationSum(nums, target):', '  out = empty list', '  path = empty list', '  walk(0, target, path, nums, out)', '  return out'],
          added: [4, 5, 6]
        }
      ],
      generateSteps({ nums, target }) {
        const items = nums.map((val, id) => ({ id, val }));
        const path = [];
        const out = [];
        const steps = [];
        const open = [];
        let asks = 0;
        const push = (o, i, left, fresh) => steps.push({
          items,
          active: i < nums.length ? [i] : [],
          trays: [row('path', path), row('out', out.map(show), fresh ? [out.length - 1] : [])],
          callStack: open.map(([a, b]) => `walk(${a}, ${b})`),
          vars: { i, left },
          ...o
        });
        push({ say: `Nothing is taken yet, and ${target} is missing.`, pseudoLine: [11, 12, 13, 14], cppLine: [19, 20, 21, 22] }, 0, target);
        const visit = (i, left) => {
          open.push([i, left]);
          if (left === 0) {
            out.push([...path]);
            push({ say: `Nothing is missing. Write down ${path.join(' + ')}.`, pseudoLine: [1, 2, 3], cppLine: [4, 5, 6] }, i, left, true);
          } else if (i === nums.length) {
            push({ say: `The list has ended, but ${left} is still missing. Go back.`, pseudoLine: [1, 4, 5], cppLine: [4, 8, 9] }, i, left);
          } else if (nums[i] <= left) {
            if (asks < 2 && i < nums.length - 1 && path.length) {
              asks++;
              push({
                say: `At place ${i} stands ${nums[i]}, and ${left} is missing.`,
                ask: { q: `The ${nums[i]} fits, and it is taken. With which place and which missing amount does the next call begin?`, choices: [
                  { text: `Place ${i}, missing ${left - nums[i]}`, why: `The ${nums[i]} may be used again, so stay here.`, right: true },
                  { text: `Place ${i + 1}, missing ${left - nums[i]}`, why: 'Then each number could be used only once.' },
                  { text: `Place ${i}, missing ${left}`, why: `The ${nums[i]} was taken, so less is missing.` }
                ] },
                pseudoLine: [1, 4], cppLine: [4, 8]
              }, i, left);
            }
            path.push(nums[i]);
            push({ say: `${nums[i]} fits into ${left}. Take it and stay at place ${i}.`, pseudoLine: [6, 7, 8], cppLine: [11, 12, 13] }, i, left);
            visit(i, left - nums[i]);
            path.pop();
            push({ say: `Take the ${nums[i]} out again and go on to the next place.`, pseudoLine: [9, 10], cppLine: [14, 16] }, i, left);
            visit(i + 1, left);
          } else {
            push({ say: `${nums[i]} is larger than ${left}. Go on to the next place.`, pseudoLine: [6, 10], cppLine: [11, 16] }, i, left);
            visit(i + 1, left);
          }
          open.pop();
        };
        visit(0, target);
        push({ say: out.length ? `${out.length === 1 ? 'One combination has' : `${out.length} combinations have`} the sum ${target}.` : `The sum ${target} cannot be made.`, pseudoLine: 15, cppLine: 23, result: out.map((p) => [...p]) }, nums.length, target);
        return steps;
      }
    }
  ],
  slips: [
    'Going on to `i + 1` after taking a number. Then nothing can be used twice.',
    'Starting each call at place $0$. Then the same mix comes up in several orders.',
    'Checking the end of the list before `left == 0`. Then combinations that end with the last number can get lost.'
  ],
  quiz: [
    {
      q: 'What are the combinations for the numbers $2, 4$ and the target $6$?',
      choices: [
        { text: '$2+2+2$ and $2+4$', why: 'And $4 + 2$ is the same as $2 + 4$.', right: true },
        { text: '$2+2+2$, $2+4$ and $4+2$', why: 'The order does not count.' },
        { text: 'Only $2+4$', why: 'A number may be used several times.' }
      ]
    },
    {
      q: 'Why must all numbers be positive?',
      choices: [
        { text: 'With a $0$ you could take it forever', why: '`left` would never get smaller, and the calls would never end.', right: true },
        { text: 'Negative numbers cannot be stored in the list', why: 'They can. The trouble lies in the recursion.' },
        { text: 'It only makes the code faster', why: 'Without this rule it may not stop at all.' }
      ]
    },
    {
      q: 'You sort the numbers first, small ones in front. A number is too large at place `i`. What can you do now?',
      choices: [
        { text: 'Return at once', why: 'All later numbers are even larger.', right: true },
        { text: 'Go back to place $0$', why: 'Those numbers have been left for good.' },
        { text: 'Take the number anyway', why: 'The sum would be too large.' }
      ]
    }
  ],
  cost: {
    time: '$O(2^{t})$',
    timeExplain: 'A rough upper limit, with $t = n + target / min$: each call either goes on by one place or takes a number, and there are at most $t$ such moves in a row.',
    space: '$O(t)$',
    spaceExplain: 'So many calls can wait at the same time. The answer itself is not counted.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/combination-sum',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/recursion-and-backtracking/combination-sum'
  }
};
