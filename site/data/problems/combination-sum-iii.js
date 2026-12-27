// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure pick(start, k, left, group, out):',
  '  if k == 0:',
  '    if left == 0:',
  '      append copy of group to out',
  '    return',
  '  for d from start to 9:',
  '    if d > left:',
  '      break',
  '    append d to group',
  '    pick(d + 1, k - 1, left - d, group, out)',
  '    remove last item of group',
  'out = empty list',
  'pick(1, k, n, empty list, out)'
];

export default {
  slug: 'combination-sum-iii',
  topic: 'recursion',
  title: 'Combination Sum III',
  summary: 'Choose exactly $k$ different digits from $1$ to $9$ whose sum is $n$. Write down all groups. Each group stands in rising order and appears once.',
  defaultInput: { k: 3, n: 8 },
  extraInputs: [{ k: 2, n: 3 }, { k: 2, n: 18 }, { k: 1, n: 5 }],
  makeInput() {
    const k = 2 + Math.floor(Math.random() * 2);
    return { k, n: k === 2 ? 3 + Math.floor(Math.random() * 9) : 6 + Math.floor(Math.random() * 4) };
  },
  expected({ k, n }) {
    const all = [];
    for (let pick = 1; pick < 512; pick++) {
      const g = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => (pick >> (d - 1)) & 1);
      if (g.length === k && g.reduce((s, d) => s + d, 0) === n) all.push(g);
    }
    return all.sort((a, b) => (a.join('') < b.join('') ? -1 : 1));
  },
  cppTest: [
    '#include <algorithm>',
    'int main() {',
    '  for (int k = 1; k <= 9; ++k) for (int n = 1; n <= 46; ++n) {',
    '    vector<vector<int>> want;',
    '    for (int m = 1; m < 512; ++m) {',
    '      vector<int> g;',
    '      int s = 0;',
    '      for (int d = 1; d <= 9; ++d) if (m >> (d - 1) & 1) { g.push_back(d); s += d; }',
    '      if ((int)g.size() == k && s == n) want.push_back(g);',
    '    }',
    '    sort(want.begin(), want.end());',
    '    if (groups(k, n) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Two limits at once: how many digits, and which sum. Both help to stop early.',
    uses: [
      { title: 'Number puzzles', detail: 'In a sum puzzle, a row of three boxes with the sum $8$ allows only two groups of digits.' },
      { title: 'Teams with a budget', detail: 'Choose a fixed number of things with a fixed total price.' }
    ]
  },
  story: {
    title: 'Always choose a larger digit next',
    text: 'If you choose the digits in rising order, each group comes up only once: $1, 2, 5$ but never $2, 1, 5$. So after a digit $d$, go on with $d + 1$ and higher. Keep two numbers: how many digits you still have to choose, and how much is still missing. When a digit is larger than what is missing, all later digits are too, so this branch is done.'
  },
  guessFirst: {
    question: 'You need $2$ digits with the sum $5$. How many groups are there?',
    choices: ['$2$', '$4$', '$3$'],
    correctIndex: 0,
    explanation: '$1 + 4$ and $2 + 3$. The orders $4 + 1$ and $3 + 2$ are the same groups.'
  },
  onlyOneNote: 'You could test all $512$ sets of digits. That works for nine digits, but it never stops early.',
  approaches: [
    {
      id: 'rising-digits',
      name: 'Choose digits in rising order',
      wasteful: null,
      idea: 'Choose the next digit, always larger than the last one. Go on with one digit less to choose and less missing. Then take the digit back and try the next.',
      hasCallStack: true,
      pseudo: plan,
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'void pick(int start, int k, int left, vector<int>& group, vector<vector<int>>& out) {',
        '    if (k == 0) {',
        '        if (left == 0) {',
        '            out.push_back(group);',
        '        }',
        '        return;',
        '    }',
        '    for (int d = start; d <= 9; d++) {',
        '        if (d > left) {',
        '            break;',
        '        }',
        '        group.push_back(d);',
        '        pick(d + 1, k - 1, left - d, group, out);',
        '        group.pop_back();',
        '    }',
        '}',
        '',
        'vector<vector<int>> groups(int k, int n) {',
        '    vector<vector<int>> out;',
        '    vector<int> group;',
        '    pick(1, k, n, group, out);',
        '    return out;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How do you avoid writing the same group twice?',
          answer: 'Choose the digits in rising order only.',
          choices: [
            { text: 'Each new digit is larger than the last', why: 'Every group has just one rising order.', right: true },
            { text: 'Compare each group with all earlier ones', why: 'That works but costs a lot of time.' },
            { text: 'Use each digit in only one group', why: 'A digit may be in many groups.' }
          ],
          code: ['choose k rising digits with the sum n'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Choose one digit, then solve the smaller rest.',
          choices: [
            { text: 'The same task with one digit less to choose', why: 'The missing sum is smaller too.', right: true },
            { text: 'The same task with the same digits', why: 'Digits up to the chosen one are no longer allowed.' },
            { text: 'Add $1$ to each digit', why: 'Digits are chosen, not changed.' }
          ],
          code: ['pick(start, k, left):', '  for each digit d from start to 9: choose d and pick the rest'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The call for digit $d$ has come back. What now?',
          answer: 'Take $d$ out of the group and try the next digit.',
          choices: [
            { text: 'Remove $d$, go on with $d + 1$', why: 'The group must look as it did before.', right: true },
            { text: 'Keep $d$ and add $d + 1$', why: 'That was done inside the call.' },
            { text: 'Empty the whole group', why: 'The digits of the earlier calls must stay.' }
          ],
          code: ['pick(start, k, left):', '  for each digit d from start to 9:', '    append d to group', '    pick(d + 1, k - 1, left - d)', '    remove d from group'],
          added: [2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which numbers change from call to call?',
          answer: 'The first allowed digit, the number of digits to choose and the missing sum.',
          choices: [
            { text: '`start`, `k` and `left`', why: 'All three get closer to the end with each choice.', right: true },
            { text: 'Only `left`', why: 'Then groups of the wrong size would come up.' },
            { text: 'Only `k`', why: 'Then the sum would not be known.' }
          ],
          code: [plan[0], '  k digits chosen: keep the group if nothing is missing', plan[5], ...plan.slice(8)],
          added: [0, 1, 3, 4]
        },
        {
          label: '5. The decision (condition)',
          question: '$k$ is $0$, but something is missing. What now?',
          answer: 'Go back without writing the group down.',
          choices: [
            { text: 'Return without keeping it', why: 'It has the right size but the wrong sum.', right: true },
            { text: 'Choose one more digit', why: 'Then the group would be too large.' },
            { text: 'Keep it all the same', why: 'Its sum is too small.' }
          ],
          code: plan,
          added: [1, 2, 3, 4, 6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What comes out for $k = 2$ and $n = 18$?',
          answer: 'Nothing. The largest sum of two different digits is $17$.',
          choices: [
            { text: 'An empty list', why: '$9 + 9$ would need the $9$ twice.', right: true },
            { text: '$[9, 9]$', why: 'The digits must be different.' },
            { text: '$[8, 9]$', why: 'Its sum is $17$.' }
          ],
          code: plan,
          added: [5, 11, 12]
        }
      ],
      generateSteps({ k: size, n }) {
        const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9];
        const steps = [];
        const out = [];
        const group = [];
        const open = [];
        let asks = 0;
        const push = (v, o) => steps.push({ items: digits.map((val) => ({ id: val, val })), sorted: group.map((d) => d - 1), trays: [{ label: 'group', items: group.map((val) => ({ id: val, val })), active: [] }, { label: 'found', items: out.map((g) => ({ id: g.join('+'), val: g.join('+') })), active: [] }], callStack: [...open], vars: v, ...o });
        push({ k: size, left: n }, { say: `Choose ${size} ${size === 1 ? 'digit' : 'different digits'} with the sum ${n}.`, pseudoLine: [11, 12], cppLine: [21, 22, 23] });
        const pick = (start, k, left) => {
          open.push(`pick(from ${start}, k ${k}, left ${left})`);
          const v = { k, left };
          if (k === 0) {
            const good = left === 0;
            const o = { say: `The group is ${group.join(', ')}. ${left} is missing.`, pseudoLine: [1, 2], cppLine: [4, 5] };
            if (asks < 3 && (good || asks < 2)) {
              asks++;
              o.ask = ask(`The group ${group.join(', ')} has all ${size} ${size === 1 ? 'digit' : 'digits'}, and ${left} is missing. What now?`,
                ['Write it down', good ? 'Size and sum both fit.' : `The sum is ${left} too small.`, good],
                ['Go back without it', good ? 'It is a proper group.' : 'The size is reached, but not the sum.', !good],
                ['Add another digit', 'The group would have too many digits.']);
            }
            push(v, o);
            if (good) {
              out.push([...group]);
              push(v, { say: `${group.join(' + ')} = ${n}. Write it down.`, pseudoLine: [2, 3, 4], cppLine: [5, 6, 8] });
            } else push(v, { say: 'The sum does not fit. Go back.', pseudoLine: 4, cppLine: 8 });
            open.pop();
            return;
          }
          for (let d = start; d <= 9; d++) {
            if (d > left) {
              push(v, { say: `${d} is more than the ${left} that is missing. Larger digits do not fit either.`, active: [d - 1], pseudoLine: [6, 7], cppLine: [11, 12] });
              break;
            }
            group.push(d);
            push(v, { say: `Choose ${d}. Then ${k - 1} more, and ${left - d} is missing.`, active: [d - 1], pseudoLine: [8, 9], cppLine: [14, 15] });
            pick(d + 1, k - 1, left - d);
            group.pop();
            push(v, { say: `Take ${d} back.`, active: [d - 1], pseudoLine: 10, cppLine: 16 });
          }
          open.pop();
        };
        pick(1, size, n);
        push({ k: size, left: n }, { say: out.length ? `${out.length} ${out.length === 1 ? 'group has' : 'groups have'} the sum ${n}.` : `No group has the sum ${n}.`, pseudoLine: 12, cppLine: 24, result: out });
        return steps;
      }
    }
  ],
  slips: [
    'Starting again from $1$ in each call. Then the same group comes up in several orders.',
    'Keeping a group whose sum fits but whose size does not.',
    'Going on with `d` instead of `d + 1`, which allows a digit twice.'
  ],
  quiz: [
    {
      q: 'Which groups come out for $k = 3$ and $n = 7$?',
      choices: [
        { text: 'Only $[1, 2, 4]$', why: 'The smallest sum is $1 + 2 + 3 = 6$, so there is only one step of room.', right: true },
        { text: '$[1, 2, 4]$ and $[1, 1, 5]$', why: 'Digits must be different.' },
        { text: '$[1, 2, 4]$ and $[2, 1, 4]$', why: 'Those are the same group.' }
      ]
    },
    {
      q: 'What is the smallest sum of $k = 4$ digits?',
      choices: [
        { text: '$10$', why: '$1 + 2 + 3 + 4$.', right: true },
        { text: '$4$', why: 'That would need four times the $1$.' },
        { text: '$30$', why: 'That is the largest: $6 + 7 + 8 + 9$.' }
      ]
    },
    {
      q: 'The loop stops when `d > left`. Why not just skip this digit?',
      choices: [
        { text: 'All later digits are even larger', why: 'So none of them fits.', right: true },
        { text: 'The group is complete then', why: 'Digits are still missing.' },
        { text: 'Skipping would give wrong groups', why: 'It would give the same groups, only later.' }
      ]
    }
  ],
  cost: {
    time: '$O(2^9 \\cdot k)$',
    timeExplain: 'There are at most $2^9 = 512$ sets of digits, and copying a group takes $k$ steps.',
    space: '$O(k)$',
    spaceExplain: 'The group and the waiting calls, besides the results.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/combination-sum-iii',
    blog: null
  }
};
