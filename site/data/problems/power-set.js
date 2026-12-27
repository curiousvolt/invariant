const show = (part) => (part.length ? part.join(' ') : '–');
const row = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

export default {
  slug: 'power-set',
  topic: 'recursion',
  title: 'Power Set',
  summary: 'A list holds different numbers. Give all its subsets, from the empty one up to the whole list. They may come in any order.',
  defaultInput: { nums: [1, 2, 3] },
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
    // count from 0 up; each binary digit says whether a number is taken
    const n = nums.length;
    return Array.from({ length: 2 ** n }, (_, pick) => nums.filter((_, i) => (pick >> (n - 1 - i)) & 1));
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
    hook: 'Put a number in, go on, take it out again, go on. These four moves are called backtracking.',
    uses: [
      { title: 'All possible selections', detail: 'Which toppings can a pizza have? Each subset of the list is one pizza.' },
      { title: 'The skeleton for puzzles', detail: 'Sudoku, queens on a chessboard and word searches are solved with the same moves.' }
    ]
  },
  story: {
    title: 'One basket for all selections',
    text: 'You go along a shelf with one basket. At each thing you first try to go on without it. When you come back, you put it in the basket and go on once more. When you come back again, you take it out, so that the basket is as you found it. At the end of the shelf you write down what is in the basket. You need only one basket, because you always clean up behind you.'
  },
  guessFirst: {
    question: 'All subsets of $[1, 2]$ are known: there are $4$. Now a $3$ is added to the list. How many subsets are there?',
    choices: ['$8$', '$5$', '$6$'],
    correctIndex: 0,
    explanation: 'Each of the $4$ old subsets stays, and each one gives a new one with the $3$ in it.'
  },
  onlyOneNote: 'There is also a way without recursion: count from $0$ to $2^n - 1$ and read each number in binary. The lesson "Power Set Bit Manipulation" shows it. Both have to write down all $2^n$ subsets, so neither can be faster.',
  approaches: [
    {
      id: 'backtracking',
      name: 'Leave it, take it, take it out again',
      wasteful: null,
      idea: '`path` holds the numbers that are taken right now. At place `i` first go on without the number, then with it. Afterwards remove it. At the end of the list, write down a copy of `path`.',
      hasCallStack: true,
      pseudo: [
        'procedure walk(i, path, nums, out):',
        '  if i == length of nums:',
        '    append list(path) to out',
        '    return',
        '  walk(i + 1, path, nums, out)',
        '  append nums[i] to path',
        '  walk(i + 1, path, nums, out)',
        '  path.pop_back()',
        'procedure powerSet(nums):',
        '  out = empty list',
        '  path = empty list',
        '  walk(0, path, nums, out)',
        '  return out'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'void walk(int i, vector<int>& path, vector<int>& nums, vector<vector<int>>& out) {',
        '    if (i == static_cast<int>(nums.size())) {',
        '        out.push_back(path);',
        '        return;',
        '    }',
        '    walk(i + 1, path, nums, out);',
        '    path.push_back(nums[i]);',
        '    walk(i + 1, path, nums, out);',
        '    path.pop_back();',
        '}',
        '',
        'vector<vector<int>> powerSet(vector<int> nums) {',
        '    vector<vector<int>> out;',
        '    vector<int> path;',
        '    walk(0, path, nums, out);',
        '    return out;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How do you make sure that no subset is missed?',
          answer: 'Decide for each number, one after the other, and try both answers each time.',
          choices: [
            { text: 'Try both answers for each number', why: 'Every subset belongs to exactly one row of answers.', right: true },
            { text: 'Pick numbers by chance until nothing new comes', why: 'You could never be sure.' },
            { text: 'Take each number together with the next one', why: 'That gives only pairs of neighbours.' }
          ],
          code: ['for each number: go on without it, then go on with it'],
          added: [0]
        },
        {
          label: '2. What repeats (recursive calls)',
          question: 'What does one call look after?',
          answer: 'One place `i`. For all later places it calls itself.',
          choices: [
            { text: 'One place, and it calls itself for the next', why: 'The rest of the list is the same task again.', right: true },
            { text: 'The whole list', why: 'Then it would have nothing to hand on.' },
            { text: 'One subset', why: 'A subset is ready only at the end of the list.' }
          ],
          code: ['walk(i, path, nums, out):', '  walk(i + 1, ...) without nums[i]', '  walk(i + 1, ...) with nums[i]'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The second call has come back. The number is still in `path`. What now?',
          answer: 'Take it out, so that `path` is as it was at the start of this call.',
          choices: [
            { text: 'Take it out again', why: 'The call before this one relies on an unchanged `path`.', right: true },
            { text: 'Leave it in', why: 'It would then turn up in subsets where it does not belong.' },
            { text: 'Empty the whole `path`', why: 'The numbers of the earlier places are still needed.' }
          ],
          code: ['walk(i, path, nums, out):', '  walk(i + 1, path, nums, out)', '  append nums[i] to path', '  walk(i + 1, path, nums, out)', '  path.pop_back()'],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do all calls share?',
          answer: 'One list `path` for the current selection and one list `out` for the results.',
          choices: [
            { text: 'One `path` and one `out`', why: 'So they are passed on, not made anew. In C++ the `&` does that.', right: true },
            { text: 'Nothing, each call has its own lists', why: 'Then the results of the inner calls would be lost.' },
            { text: 'The place `i`', why: 'Each call has its own place.' }
          ],
          code: ['procedure walk(i, path, nums, out):', '  walk(i + 1, path, nums, out)', '  append nums[i] to path', '  walk(i + 1, path, nums, out)', '  path.pop_back()', 'procedure powerSet(nums):', '  out = empty list', '  path = empty list', '  walk(0, path, nums, out)', '  return out'],
          added: [0, 5, 6, 7, 8, 9]
        },
        {
          label: '5. The decision (base case)',
          question: 'When is a subset ready?',
          answer: 'When all numbers have been decided, so when `i` is the length of the list.',
          choices: [
            { text: 'When `i` is the length of the list', why: 'Behind the last place nothing is left to decide.', right: true },
            { text: 'When `path` is as long as the list', why: 'That is so for only one subset, the whole list.' },
            { text: 'When a number was taken', why: 'Later numbers are still open.' }
          ],
          code: ['procedure walk(i, path, nums, out):', '  if i == length of nums:', '    append path to out', '    return', '  walk(i + 1, path, nums, out)', '  append nums[i] to path', '  walk(i + 1, path, nums, out)', '  path.pop_back()', 'procedure powerSet(nums):', '  out = empty list', '  path = empty list', '  walk(0, path, nums, out)', '  return out'],
          added: [1, 2, 3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: '`path` goes on changing after it was written down. Why must `out` get a copy?',
          answer: 'Otherwise all entries of `out` would be the same list, and it is empty at the end.',
          choices: [
            { text: 'Otherwise all entries would be the same list', why: '`list(path)` makes a new list. In C++ `push_back` copies by itself.', right: true },
            { text: 'A copy is faster', why: 'It takes time. But it is needed.' },
            { text: 'To sort the copy', why: 'The order does not matter here.' }
          ],
          code: ['procedure walk(i, path, nums, out):', '  if i == length of nums:', '    append list(path) to out', '    return', '  walk(i + 1, path, nums, out)', '  append nums[i] to path', '  walk(i + 1, path, nums, out)', '  path.pop_back()', 'procedure powerSet(nums):', '  out = empty list', '  path = empty list', '  walk(0, path, nums, out)', '  return out'],
          added: [2]
        }
      ],
      generateSteps({ nums }) {
        const items = nums.map((val, id) => ({ id, val }));
        const path = [];
        const out = [];
        const steps = [];
        const open = [];
        let asks = 0;
        const push = (o, i) => steps.push({
          items,
          active: i < nums.length ? [i] : [],
          trays: [row('path', path), row('out', out.map(show), o.fresh ? [out.length - 1] : [])],
          callStack: open.map((x) => `walk(${x})`),
          vars: { i, found: out.length },
          ...o
        });
        push({ say: 'Nothing is taken yet, and nothing is written down.', pseudoLine: [8, 9, 10, 11], cppLine: [14, 15, 16, 17] }, 0);
        const visit = (i) => {
          open.push(i);
          if (i === nums.length) {
            if (asks === 2 && out.length > 3) {
              asks++;
              const right = show(path);
              const a = show(path.length ? path.slice(0, -1) : [nums[0]]);
              const b = show(path.length === nums.length ? [nums[0]] : nums);
              push({
                say: 'The end of the list is reached.',
                ask: { q: 'Which subset is written down now?', choices: [
                  { text: right, why: 'Exactly what is in path.', right: true },
                  { text: a, why: 'That is not what path holds now.' },
                  { text: b === a ? show(nums.slice(1)) : b, why: 'Only the numbers in path are taken.' }
                ] },
                pseudoLine: 1, cppLine: 4
              }, i);
            }
            out.push([...path]);
            push({ say: path.length ? `All decided. Write down a copy of path: ${path.join(', ')}.` : 'All decided. Write down the empty subset.', pseudoLine: [1, 2, 3], cppLine: [4, 5, 6], fresh: true }, i);
          } else {
            push({ say: `Place ${i}: first go on without the ${nums[i]}.`, pseudoLine: 4, cppLine: 8 }, i);
            visit(i + 1);
            path.push(nums[i]);
            push({ say: `Back at place ${i}. Put the ${nums[i]} into path and go on.`, pseudoLine: [5, 6], cppLine: [9, 10] }, i);
            visit(i + 1);
            if (asks < 2 && path.length > 1) {
              asks++;
              const before = path.slice(0, -1);
              push({
                say: `Back at place ${i}. Both ways have been tried.`,
                ask: { q: `path holds ${path.join(', ')}. What does this call do before it ends?`, choices: [
                  { text: `Take out the ${nums[i]}`, why: `So path is ${before.length ? before.join(', ') : 'empty'} again, as this call found it.`, right: true },
                  { text: 'Empty path completely', why: 'Only the own number may be taken out.' },
                  { text: 'Leave path as it is', why: `The ${nums[i]} would stay in subsets where it does not belong.` }
                ] },
                pseudoLine: 6, cppLine: 10
              }, i);
            }
            path.pop();
            push({ say: `Take the ${nums[i]} out again. This call is done.`, pseudoLine: 7, cppLine: 11 }, i);
          }
          open.pop();
        };
        visit(0);
        push({ say: `All ${out.length} subsets are written down.`, pseudoLine: 12, cppLine: 18, result: out.map((p) => [...p]) }, nums.length);
        return steps.map(({ fresh, ...s }) => s);
      }
    }
  ],
  slips: [
    'Not taking the number out again. It then shows up in all later subsets.',
    'Writing down `path` itself and not a copy, in languages where a list is shared.',
    'Forgetting the empty subset.'
  ],
  quiz: [
    {
      q: 'How many subsets of $[1, 2, 3, 4]$ contain the $4$?',
      choices: [
        { text: '$8$', why: 'Half of all $16$: the $4$ is taken, and the other three are free.', right: true },
        { text: '$4$', why: 'The other three numbers give $2^3$ possibilities.' },
        { text: '$16$', why: 'Those are all subsets, also the ones without the $4$.' }
      ]
    },
    {
      q: 'The list may now hold equal numbers, like $[1, 2, 2]$. What goes wrong?',
      choices: [
        { text: 'Some subsets come up twice', why: '$[2]$ comes once from the first $2$ and once from the second.', right: true },
        { text: 'Some subsets are missing', why: 'All selections are still tried.' },
        { text: 'It runs forever', why: 'Each call still moves on by one place.' }
      ]
    },
    {
      q: 'Why can no method be faster than about $2^n$ steps?',
      choices: [
        { text: 'There are $2^n$ subsets to write down', why: 'The answer itself is that long.', right: true },
        { text: 'Recursion is slow', why: 'Without recursion the answer is just as long.' },
        { text: 'The list has to be sorted first', why: 'It does not have to be.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot 2^n)$',
    timeExplain: 'There are $2^n$ subsets of $n$ numbers, and writing one down takes up to $n$ steps.',
    space: '$O(n)$',
    spaceExplain: '`path` and the waiting calls hold at most $n + 1$ entries. The answer itself is not counted.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/power-set',
    blog: null
  }
};
