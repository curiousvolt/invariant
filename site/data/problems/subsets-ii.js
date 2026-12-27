const tiles = (list) => list.map((val, id) => ({ id, val }));

// One labelled row under the stage.
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'subsets-ii',
  topic: 'recursion',
  title: 'Subsets II',
  summary: 'A list may hold the same number several times. Write down all different groups you can pick from it, each only once. The empty group counts too.',
  defaultInput: { nums: [2, 1, 2] },
  extraInputs: [{ nums: [4] }, { nums: [3, 3, 3] }, { nums: [5, 1] }],
  makeInput() {
    const n = 2 + Math.floor(Math.random() * 2);
    return { nums: Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 3)) };
  },
  expected({ nums }) {
    const a = [...nums].sort((x, y) => x - y);
    const seen = new Map();
    for (let m = 0; m < 1 << a.length; m++) {
      const g = a.filter((_, i) => (m >> i) & 1);
      seen.set(g.join(), g);
    }
    return [...seen.values()].sort((x, y) => {
      for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i] - y[i];
      return x.length - y.length;
    });
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a(t == 0 ? 0 : 1 + rand() % 9);',
    '    for (int& x : a) x = rand() % 5;',
    '    vector<vector<int>> got = subsetsNoRepeats(a);',
    '    sort(a.begin(), a.end());',
    '    set<vector<int>> want;',
    '    for (int m = 0; m < (1 << a.size()); ++m) { vector<int> g; for (int i = 0; i < (int)a.size(); ++i) if (m >> i & 1) g.push_back(a[i]); want.insert(g); }',
    '    if (got.size() != want.size()) return 1;',
    '    if (set<vector<int>>(got.begin(), got.end()) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Two equal coins make no difference in your hand. A good list of all choices should not pretend that they do.',
    uses: [
      { title: 'Choosing toppings', detail: 'With two portions of cheese and one of olives, "cheese and olives" is one choice, whichever portion of cheese you mean.' },
      { title: 'Test cases without repeats', detail: 'When you try all combinations of settings, equal ones only waste time.' }
    ]
  },
  story: {
    title: 'Let the first of the twins go first',
    text: 'Take a list with two equal numbers. To pick just one of them, you could take the left or the right one, and both give the same group. So agree on a rule: at each decision, only the first of several equal numbers may be tried. The others may be used only after the first one is already in the group. One small rule, and no group appears twice.'
  },
  guessFirst: {
    question: 'How many different groups can you pick from [7, 7, 7]?',
    choices: ['$3$', '$4$', '$8$'],
    correctIndex: 1,
    explanation: 'Only the number of sevens matters: none, one, two or three. $8$ would count equal groups again and again.'
  },
  onlyOneNote: 'You could build all $2^n$ groups and throw out repeats with a set. That builds the repeats first. The rule here never makes them.',
  approaches: [
    {
      id: 'skip-twins',
      name: 'Skip equal numbers at each choice',
      wasteful: null,
      idea: 'Sort the list so that equal numbers stand together. Write down the current group, then try each later number as the next member. If a number equals the one just tried at this same choice, skip it.',
      hasCallStack: true,
      pseudo: [
        'procedure grow(start, group, nums, out):',
        '  append list(group) to out',
        '  for i from start to length of nums - 1:',
        '    if i > start and nums[i] == nums[i - 1]:',
        '      continue',
        '    append nums[i] to group',
        '    grow(i + 1, group, nums, out)',
        '    group.pop_back()',
        'procedure subsetsNoRepeats(nums):',
        '  sort nums',
        '  out = empty list',
        '  group = empty list',
        '  grow(0, group, nums, out)',
        '  return out'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'void grow(int start, vector<int>& group, vector<int>& nums, vector<vector<int>>& out) {',
        '    out.push_back(group);',
        '    for (int i = start; i < (int)nums.size(); i++) {',
        '        if (i > start && nums[i] == nums[i - 1]) {',
        '            continue;',
        '        }',
        '        group.push_back(nums[i]);',
        '        grow(i + 1, group, nums, out);',
        '        group.pop_back();',
        '    }',
        '}',
        '',
        'vector<vector<int>> subsetsNoRepeats(vector<int> nums) {',
        '    sort(nums.begin(), nums.end());',
        '    vector<vector<int>> out;',
        '    vector<int> group;',
        '    grow(0, group, nums, out);',
        '    return out;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You have the group [1] and the numbers $2, 2$ are still free. Which groups of two can follow?',
          answer: 'Only [1, 2]. Taking the left or the right $2$ makes no difference.',
          choices: [
            { text: 'One: [1, 2]', why: 'Both twos lead to the same group.', right: true },
            { text: 'Two: one for each $2$', why: 'They would look exactly the same.' },
            { text: 'None', why: 'A $2$ may still be added.' }
          ],
          code: ['write down the group, then try every different number as its next member'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats at each choice?',
          answer: 'Try each number that is still free as the next member of the group.',
          choices: [
            { text: 'Trying each free number as the next member', why: 'Each one starts its own family of groups.', right: true },
            { text: 'Trying only the next free number', why: 'Then groups that leave it out would be missing.' },
            { text: 'Starting again with an empty group', why: 'You extend the group you have.' }
          ],
          code: ['write down the group', 'for each number after the last one taken:', '  try it as the next member'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What happens after you have put a number in?',
          answer: 'The same procedure runs for the longer group, and afterwards the number is taken out again.',
          choices: [
            { text: 'Go on with the longer group, then take the number out', why: 'So the next number can be tried in the same place.', right: true },
            { text: 'Leave it in for good', why: 'Then later groups could never be without it.' },
            { text: 'Take it out at once', why: 'Then nothing would ever be built on it.' }
          ],
          code: ['write down the group', 'for i from start on:', '  put nums[i] into the group', '  do the same for the longer group, with the numbers after i', '  take nums[i] out again'],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which places are still free after you have taken the number at place $i$?',
          answer: 'Only those after $i$. So each group is built in one order only.',
          choices: [
            { text: 'The places from $i + 1$ on', why: 'Then [1, 2] appears, but never [2, 1] as well.', right: true },
            { text: 'All places except $i$', why: 'Then the same group would come up in several orders.' },
            { text: 'The places from $i$ on', why: 'Then the same number could be taken twice.' }
          ],
          code: ['procedure grow(start, group, nums, out):', '  append list(group) to out', '  for i from start to length of nums - 1:', '    append nums[i] to group', '    grow(i + 1, group, nums, out)', '    group.pop_back()'],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'When do you skip a number that equals the one before it?',
          answer: 'Only if the one before was tried at this same choice, so when `i > start`.',
          choices: [
            { text: 'When it is not the first candidate of this choice', why: 'Its twin has just been tried in this very place.', right: true },
            { text: 'Always', why: 'Then [2, 2] could never be built.' },
            { text: 'Never', why: 'Then [1, 2] would appear twice.' }
          ],
          code: ['procedure grow(start, group, nums, out):', '  append list(group) to out', '  for i from start to length of nums - 1:', '    if i > start and nums[i] == nums[i - 1]:', '      continue', '    append nums[i] to group', '    grow(i + 1, group, nums, out)', '    group.pop_back()'],
          added: [3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why must the list be sorted first?',
          answer: 'The rule compares only neighbours. Equal numbers must stand side by side for that.',
          choices: [
            { text: 'So that equal numbers are neighbours', why: 'In [2, 1, 2] the rule would not see that the two $2$ are equal.', right: true },
            { text: 'So that the groups come out short first', why: 'They do not, and nobody asks for it.' },
            { text: 'So that the search ends earlier', why: 'It visits the same groups in any order.' }
          ],
          code: ['procedure grow(start, group, nums, out):', '  append list(group) to out', '  for i from start to length of nums - 1:', '    if i > start and nums[i] == nums[i - 1]:', '      continue', '    append nums[i] to group', '    grow(i + 1, group, nums, out)', '    group.pop_back()', 'procedure subsetsNoRepeats(nums):', '  sort nums', '  out = empty list', '  group = empty list', '  grow(0, group, nums, out)', '  return out'],
          added: [3, 9]
        }
      ],
      generateSteps({ nums: given }) {
        const nums = [...given].sort((a, b) => a - b);
        const steps = [];
        const group = [];
        const at = [];
        const out = [];
        const open = [];
        let asks = 0;
        const show = (g) => (g.length ? g.join(' ') : 'empty');
        const push = (o) => steps.push({ items: tiles(nums), sorted: [...at], trays: [tray('group', group), tray('written down', out.map(show))], callStack: open.map((s) => `grow(start ${s})`), vars: { size: group.length, groups: out.length }, ...o });
        push({ say: `Sort the list first: ${nums.join(', ')}. Equal numbers now stand together.`, pseudoLine: [9, 10, 11, 12], cppLine: [17, 18, 19, 20] });
        const grow = (start) => {
          open.push(start);
          out.push([...group]);
          push({ say: group.length ? `Write down the group ${show(group)}.` : 'Write down the empty group.', pseudoLine: 1, cppLine: 5 });
          for (let i = start; i < nums.length; i++) {
            const twin = i > start && nums[i] === nums[i - 1];
            if (i > 0 && nums[i] === nums[i - 1] && asks < 3) {
              asks++;
              push({
                say: `The next candidate is the ${nums[i]} at place ${i}. The number before it is a ${nums[i - 1]} too.`, active: [i], pseudoLine: [3, 4], cppLine: [7, 8],
                ask: ask(`The group is ${show(group)}. This choice began at place ${start}, and you are at place ${i}, another ${nums[i]}. Take it?`,
                  ['Skip it', twin ? `The ${nums[i]} before it was tried in this same place.` : `The ${nums[i]} before it is already in the group, so this one makes a new group.`, twin],
                  ['Take it', twin ? `That would give ${show([...group, nums[i]])} a second time.` : 'Its twin is in the group already, so taking this one gives something new.', !twin],
                  ['Stop here', 'Later numbers may still differ.'])
              });
            }
            if (twin) {
              push({ say: `Skip this ${nums[i]}. Its twin has just been tried here.`, active: [i], pseudoLine: [3, 4], cppLine: [7, 8] });
              continue;
            }
            group.push(nums[i]);
            at.push(i);
            push({ say: `Put in the ${nums[i]} from place ${i}, and go on with the longer group.`, active: [i], pseudoLine: [5, 6], cppLine: [10, 11] });
            grow(i + 1);
            group.pop();
            at.pop();
            push({ say: `Take the ${nums[i]} out again.`, active: [i], pseudoLine: 7, cppLine: 12 });
          }
          open.pop();
        };
        grow(0);
        push({ say: `Done. There are ${out.length} different groups.`, pseudoLine: 13, cppLine: 21, result: out });
        return steps;
      }
    }
  ],
  slips: [
    'Skipping every number that equals its neighbour. Then groups with two equal numbers are lost.',
    'Forgetting to sort. The rule sees only neighbours.',
    'Forgetting to take the number out after the call. Later groups then carry it along.'
  ],
  quiz: [
    {
      q: 'The sorted list is [1, 1, 2]. How many different groups are there?',
      choices: [
        { text: '$6$', why: 'None, 1, 1 1, 1 1 2, 1 2 and 2.', right: true },
        { text: '$8$', why: 'That counts the groups 1 and 1 2 twice.' },
        { text: '$4$', why: 'That is too few: count again, with 0, 1 or 2 ones and with or without the 2.' }
      ]
    },
    {
      q: 'The choice starts at place $3$, and `nums[3]` equals `nums[2]`. Skip it?',
      choices: [
        { text: 'Take it', why: 'It is the first candidate of this choice, and its twin is already in the group.', right: true },
        { text: 'Skip it', why: 'The skip rule holds only for i > start.' },
        { text: 'Skip it and stop', why: 'Other numbers may still follow.' }
      ]
    },
    {
      q: 'What is written down first?',
      choices: [
        { text: 'The empty group', why: 'The procedure writes the group before it adds anything.', right: true },
        { text: 'The largest group', why: 'It appears only after several numbers have been added.' },
        { text: 'The first number alone', why: 'That is the second one.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot 2^n)$',
    timeExplain: 'In the worst case all numbers differ. Then there are $2^n$ groups, and copying one takes up to $n$ steps.',
    space: '$O(n)$',
    spaceExplain: 'The group and the open calls hold at most $n$ entries, besides the answer itself.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/subsets-ii',
    blog: null
  }
};
