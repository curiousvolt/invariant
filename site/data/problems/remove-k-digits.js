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
  slug: 'remove-k-digits',
  topic: 'stacks-queues',
  title: 'Remove K Digits',
  summary: 'A number is given as a row of digits. Remove exactly $k$ of them, without changing the order of the rest, so that the number that stays is as small as possible.',
  defaultInput: { digits: [1, 4, 3, 2, 2, 1, 9], k: 3 },
  extraInputs: [{ digits: [1, 0, 2, 0, 0], k: 1 }, { digits: [1, 0], k: 2 }, { digits: [1, 2, 3], k: 1 }, { digits: [9], k: 1 }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 3);
    return { digits: Array.from({ length: n }, (_, i) => (i ? Math.floor(Math.random() * 10) : 1 + Math.floor(Math.random() * 9))), k: 1 + Math.floor(Math.random() * 3) };
  },
  expected({ digits, k }) {
    let best = Infinity;
    for (let m = 0; m < 1 << digits.length; m++) {
      const rest = digits.filter((_, i) => (m >> i) & 1);
      if (rest.length === digits.length - k) best = Math.min(best, Number(rest.join('') || '0'));
    }
    return [...String(best)].map(Number);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <climits>',
    'int main() {',
    '  auto ref = [](const vector<int>& d, int k) {',
    '    long long best = LLONG_MAX;',
    '    int n = d.size();',
    '    for (int m = 0; m < (1 << n); ++m) { int c = 0; long long v = 0; for (int i = 0; i < n; ++i) if (m >> i & 1) { v = v * 10 + d[i]; ++c; } if (c == n - k) best = min(best, v); }',
    '    vector<int> r;',
    '    if (best == 0) return vector<int>{0};',
    '    while (best) { r.insert(r.begin(), best % 10); best /= 10; }',
    '    return r;',
    '  };',
    '  vector<pair<vector<int>, int>> fixed = {{{1, 4, 3, 2, 2, 1, 9}, 3}, {{1, 0, 2, 0, 0}, 1}, {{1, 0}, 2}, {{1, 2, 3, 4}, 2}, {{9, 8, 7}, 2}, {{5}, 0}, {{1, 1, 1}, 2}, {{1, 0, 0, 0, 1}, 1}};',
    '  for (auto& f : fixed) if (smallestAfterRemoving(f.first, f.second) != ref(f.first, f.second)) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<int> d(1 + rand() % 10);',
    '    for (int& x : d) x = rand() % 10;',
    '    if (d[0] == 0) d[0] = 1;',
    '    int k = rand() % (d.size() + 1);',
    '    if (smallestAfterRemoving(d, k) != ref(d, k)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'In a number, one place further left is worth more than everything to its right. So a smaller digit further left always wins.',
    uses: [
      { title: 'The earliest word', detail: 'Remove a few letters from a word so that the rest comes as early as possible in the dictionary. It is the same rule.' },
      { title: 'A cheaper code', detail: 'Whenever the first position weighs more than all later ones together, improve the front first.' }
    ]
  },
  story: {
    title: 'A hill must go',
    text: 'Read the digits from the left. As long as they rise, removing one brings little. But when a digit is followed by a smaller one, like the $4$ in $1\\,4\\,3$, taking out the $4$ lets the $3$ move to the more valuable place. So you look for the first "hill" and remove its top. Then you look back, because a new hill may have formed.'
  },
  guessFirst: {
    question: 'You remove one digit from $132$. What is the smallest number you can get?',
    choices: ['$13$', '$12$', '$32$'],
    correctIndex: 1,
    explanation: 'The $3$ is larger than the $2$ behind it. Without it, $12$ is left. The others give $13$ and $32$.'
  },
  onlyOneNote: 'Trying all choices of $k$ digits is far too much work. The rule "remove a digit that is followed by a smaller one" leaves nothing to try.',
  approaches: [
    {
      id: 'drop-hills',
      name: 'Drop a digit when a smaller one follows',
      wasteful: null,
      idea: 'Build the answer digit by digit. While the last kept digit is larger than the new one and you may still remove something, remove it. If removals are left at the end, cut from the end.',
      hasCallStack: false,
      pseudo: [
        'procedure smallestAfterRemoving(digits, k):',
        '  kept = empty list',
        '  for each d in digits:',
        '    while k > 0 and kept is not empty and kept[length of kept - 1] > d:',
        '      kept.pop_back()',
        '      k = k - 1',
        '    append d to kept',
        '  while k > 0:',
        '    kept.pop_back()',
        '    k = k - 1',
        '  answer = empty list',
        '  for each d in kept:',
        '    if d != 0 or length of answer > 0:',
        '      append d to answer',
        '  if answer is empty:',
        '    append 0 to answer',
        '  return answer'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> smallestAfterRemoving(const vector<int>& digits, int k) {',
        '    vector<int> kept;',
        '    for (int d : digits) {',
        '        while (k > 0 && !kept.empty() && kept.back() > d) {',
        '            kept.pop_back();',
        '            k--;',
        '        }',
        '        kept.push_back(d);',
        '    }',
        '    while (k > 0) {',
        '        kept.pop_back();',
        '        k--;',
        '    }',
        '    vector<int> answer;',
        '    for (int d : kept) {',
        '        if (d != 0 || answer.size() > 0) {',
        '            answer.push_back(d);',
        '        }',
        '    }',
        '    if (answer.empty()) {',
        '        answer.push_back(0);',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Two numbers have the same length. How do you see which one is smaller?',
          answer: 'At the first place where they differ. The smaller digit there decides.',
          choices: [
            { text: 'By the first digit in which they differ', why: 'All later digits together weigh less than one step at this place.', right: true },
            { text: 'By the last digit', why: 'It has the smallest weight.' },
            { text: 'By the sum of the digits', why: '$19$ has a larger sum than $20$ and is smaller.' }
          ],
          code: ['make the digits at the front as small as possible'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What do you do with each new digit?',
          answer: 'See whether it can push out larger digits right before it, then keep it.',
          choices: [
            { text: 'Let it push out larger digits before it, then keep it', why: 'So a small digit moves as far left as it can.', right: true },
            { text: 'Keep it only if it is small', why: 'Every digit is kept at first. It may be pushed out later.' },
            { text: 'Compare it with all digits', why: 'Only the last kept ones stand in its way.' }
          ],
          code: ['for each digit d:', '  remove larger digits right before it', '  keep d'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The kept digits are $1, 4$ and a $3$ comes. One removal is left. What do you do?',
          answer: 'Remove the $4$. Then the $3$ stands on the second place: $13$ instead of $14$.',
          choices: [
            { text: 'Remove the $4$ and keep the $3$', why: 'The second place gets a smaller digit.', right: true },
            { text: 'Remove the $3$', why: 'Then the $4$ stays on the valuable place.' },
            { text: 'Remove the $1$', why: 'Then the number begins with a $4$ or $3$.' }
          ],
          code: ['for each digit d:', '  while the last kept digit is larger than d: remove it', '  keep d'],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What limits the removing?',
          answer: 'The number $k$. Each removal uses up one.',
          choices: [
            { text: 'How many removals are left', why: 'Without any left, all further digits are just kept.', right: true },
            { text: 'The number of digits kept', why: 'It only must not be empty.' },
            { text: 'The value of the new digit', why: 'That decides whether to remove, not how often.' }
          ],
          code: ['procedure smallestAfterRemoving(digits, k):', '  kept = empty list', '  for each d in digits:', '    while k > 0 and kept is not empty and kept[length of kept - 1] > d:', '      kept.pop_back()', '      k = k - 1', '    append d to kept'],
          added: [0, 1, 2, 3, 4, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'The digits only rise, like $1, 2, 3, 4$, and $k$ is $2$. The loop removes nothing. What now?',
          answer: 'Cut the last two. They are the largest and stand on the least valuable places.',
          choices: [
            { text: 'Cut from the end', why: 'In rising digits, removing the last ones does the least harm.', right: true },
            { text: 'Leave the number as it is', why: 'Exactly $k$ digits must go.' },
            { text: 'Cut from the front', why: 'Then the number would begin with $3$.' }
          ],
          code: ['procedure smallestAfterRemoving(digits, k):', '  kept = empty list', '  for each d in digits:', '    while k > 0 and kept is not empty and kept[length of kept - 1] > d:', '      kept.pop_back()', '      k = k - 1', '    append d to kept', '  while k > 0:', '    kept.pop_back()', '    k = k - 1', 'return kept'],
          added: [7, 8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The kept digits are $0, 2, 0, 0$. What is the answer?',
          answer: '$200$. Zeros in front are left out. If nothing is left at all, the answer is $0$.',
          choices: [
            { text: '$200$', why: 'A zero in front has no meaning, later zeros do.', right: true },
            { text: '$2$', why: 'The zeros behind the $2$ belong to the number.' },
            { text: '$0200$', why: 'Numbers are not written like that.' }
          ],
          code: ['procedure smallestAfterRemoving(digits, k):', '  kept = empty list', '  for each d in digits:', '    while k > 0 and kept is not empty and kept[length of kept - 1] > d:', '      kept.pop_back()', '      k = k - 1', '    append d to kept', '  while k > 0:', '    kept.pop_back()', '    k = k - 1', '  answer = empty list', '  for each d in kept:', '    if d != 0 or length of answer > 0:', '      append d to answer', '  if answer is empty:', '    append 0 to answer', '  return answer'],
          added: [10, 11, 12, 13, 14, 15]
        }
      ],
      generateSteps({ digits, k: given }) {
        const steps = [];
        const kept = [];
        let k = given;
        let asks = 0;
        const push = (i, o) => steps.push({ items: tiles(digits), sorted: digits.map((_, j) => j).filter((j) => j < i), trays: [{ label: 'kept', items: kept.map((j) => ({ id: `k${j}`, val: digits[j] })), active: [] }], vars: { 'removals left': k }, ...o });
        push(0, { say: `Remove exactly ${given} of the ${digits.length} digits.`, pseudoLine: 1, cppLine: 4 });
        digits.forEach((d, i) => {
          let g = 0;
          while (g < k && g < kept.length && digits[kept[kept.length - 1 - g]] > d) g++;
          if (asks < 3 && kept.length && (g || (asks < 1 && i === 1)) && k > 0) {
            asks++;
            const list = kept.map((j) => digits[j]).join(' ');
            const name = (x) => (x === 0 ? 'None' : x === 1 ? `Only the last one, ${digits[kept[kept.length - 1]]}` : `The last ${x}`);
            push(i, {
              say: `The next digit is ${d}. Kept so far: ${list}.`, active: [i], pseudoLine: [3, 4, 5], cppLine: [6, 7, 8],
              ask: ask(`Kept are ${list}, a ${d} comes, and ${k} ${k === 1 ? 'removal is' : 'removals are'} left. Which kept digits go?`,
                [name(g), g ? (g === k ? 'Each is larger than the new digit, and then no removal is left.' : `They are larger than ${d}, so it moves further left.`) : `${digits[kept[kept.length - 1]]} is not larger than ${d}.`, true],
                [name(0), `${digits[kept[kept.length - 1]]} is larger than ${d}, so it should make room.`], [name(g + 1), kept.length > g ? 'That is one too many.' : 'There are not that many.'], [name(g + 2), 'That is too many.'])
            });
          }
          while (k > 0 && kept.length && digits[kept[kept.length - 1]] > d) {
            const j = kept.pop();
            k--;
            push(i, { say: `${digits[j]} is larger than ${d}. Remove it. ${k} ${k === 1 ? 'removal is' : 'removals are'} left.`, active: [i, j], pseudoLine: [3, 4, 5], cppLine: [6, 7, 8] });
          }
          kept.push(i);
          push(i + 1, { say: `Keep the ${d}.`, active: [i], pseudoLine: 6, cppLine: 10 });
        });
        while (k > 0) {
          const j = kept.pop();
          k--;
          push(digits.length, { say: `A removal is left. Cut the last digit, ${digits[j]}.`, active: [j], pseudoLine: [7, 8, 9], cppLine: [12, 13, 14] });
        }
        if (!asks) push(digits.length, { say: 'All digits have been read.', pseudoLine: [7, 8, 9], cppLine: [12, 13, 14], ask: ask('All removals are used. What still has to be checked?', ['Zeros at the front', 'They have no meaning in a number.', true], ['Zeros at the end', 'They belong to the number.'], ['Whether the digits are sorted', 'They need not be.']) });
        const rest = kept.map((j) => digits[j]);
        const answer = [...String(Number(rest.join('') || '0'))].map(Number);
        if (rest.length !== answer.length) push(digits.length, { say: rest.length ? 'Leave out the zeros at the front.' : 'No digit is left. That counts as 0.', ...(rest.length ? { pseudoLine: [10, 11, 12, 13], cppLine: [16, 17, 18, 19] } : { pseudoLine: [14, 15], cppLine: [22, 23] }) });
        push(digits.length, { say: `The smallest number is ${answer.join('')}.`, trays: [tray('answer', answer)], pseudoLine: 16, cppLine: 25, result: answer });
        return steps;
      }
    }
  ],
  slips: [
    'Removing the $k$ largest digits. What counts is the place, not only the size.',
    'Forgetting to cut from the end when the digits only rise.',
    'Leaving zeros at the front, or returning nothing when all digits are gone.'
  ],
  quiz: [
    {
      q: 'Remove one digit from $5281$. What is the smallest result?',
      choices: [
        { text: '$281$', why: 'The 5 is larger than the 2 behind it.', right: true },
        { text: '$521$', why: 'That removes the largest digit, but the 5 still stands in front.' },
        { text: '$528$', why: 'That only cuts the end.' }
      ]
    },
    {
      q: 'Remove two digits from $1234$. What is the smallest result?',
      choices: [
        { text: '$12$', why: 'The digits rise, so cut the end.', right: true },
        { text: '$34$', why: 'That removes the small digits at the front.' },
        { text: '$14$', why: '12 is smaller.' }
      ]
    },
    {
      q: 'Remove one digit from $1002$. What is the answer?',
      choices: [
        { text: '$2$', why: 'Without the 1, the digits are 0 0 2, and the zeros in front go.', right: true },
        { text: '$100$', why: 'Cutting the 2 gives 100, which is larger than 2.' },
        { text: '$002$', why: 'Zeros in front are not written.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each of the $n$ digits is kept once and removed at most once.',
    space: '$O(n)$',
    spaceExplain: 'The kept digits.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/remove-k-digits',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/maths-and-number-theory/remove-k-digits'
  }
};
