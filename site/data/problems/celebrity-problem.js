// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};
// The table with the numbers of the people around it.
const table = (m, active = [], done = []) => ({ rows: [['', ...m.map((_, i) => `p${i}`)], ...m.map((row, i) => [`p${i}`, ...row])].map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active: active.map(([r, c]) => [r + 1, c + 1]), done: done.map(([r, c]) => [r + 1, c + 1]) });

const plan = [
  'procedure celebrity(knows):',
  '  low = 0, high = n - 1',
  '  while low < high:',
  '    if knows[low][high] == 1: low = low + 1',
  '    else: high = high - 1',
  '  for i from 0 to n - 1:',
  '    if i == low: continue',
  '    if knows[low][i] == 1 or knows[i][low] == 0:',
  '      return -1',
  '  return low'
];

export default {
  slug: 'celebrity-problem',
  topic: 'stacks-queues',
  title: 'Celebrity Problem',
  summary: 'At a party of $n$ people, a celebrity is someone whom everyone else knows but who knows nobody else. `knows[i][j]` is $1$ if person $i$ knows person $j$. Return the number of the celebrity, or $-1$ if there is none.',
  defaultInput: { knows: [[0, 1, 1, 0], [0, 0, 1, 0], [0, 0, 0, 0], [1, 0, 1, 0]] },
  extraInputs: [{ knows: [[0]] }, { knows: [[0, 1], [1, 0]] }, { knows: [[0, 0, 1], [0, 0, 1], [1, 0, 0]] }],
  makeInput() {
    const n = 3 + Math.floor(Math.random() * 2);
    const knows = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i !== j && Math.random() < 0.5 ? 1 : 0)));
    if (Math.random() < 0.75) {
      const c = Math.floor(Math.random() * n);
      for (let i = 0; i < n; i++) if (i !== c) [knows[i][c], knows[c][i]] = [1, 0];
    }
    return { knows };
  },
  expected({ knows }) {
    return knows.findIndex((row, i) => row.every((x, j) => i === j || !x) && knows.every((other, j) => i === j || other[i]));
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 3000; ++t) {',
    '    int n = 1 + rand() % 6;',
    '    vector<vector<int>> m(n, vector<int>(n, 0));',
    '    for (int i = 0; i < n; ++i) for (int j = 0; j < n; ++j) if (i != j) m[i][j] = rand() % 2;',
    '    if (rand() % 2) { int c = rand() % n; for (int i = 0; i < n; ++i) if (i != c) { m[i][c] = 1; m[c][i] = 0; } }',
    '    int want = -1;',
    '    for (int i = 0; i < n; ++i) { bool ok = true; for (int j = 0; j < n; ++j) if (i != j && (m[i][j] || !m[j][i])) ok = false; if (ok) want = i; }',
    '    if (celebrity(m) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'There are about $n^2$ possible questions "does $i$ know $j$?". Around $3n$ of them are enough.',
    uses: [
      { title: 'Ruling out', detail: 'You need not find the right one directly. Rule out one wrong one with each question.' },
      { title: 'Candidate, then check', detail: 'First find the only one who could be it, then test this one thoroughly.' }
    ]
  },
  story: {
    title: 'Every answer rules somebody out',
    text: 'Ask one question: does $A$ know $B$? If the answer is "yes", $A$ is out, for a celebrity knows nobody. If it is "no", $B$ is out, for everybody knows the celebrity. So each question removes one person. After $n - 1$ questions, one person is left. This one need not be a celebrity, but nobody else can be. So check the last one against all others.'
  },
  guessFirst: {
    question: 'Person $2$ does not know person $5$. Who can no longer be the celebrity?',
    choices: ['Person $2$', 'Person $5$', 'Neither'],
    correctIndex: 1,
    explanation: 'Everybody must know the celebrity, and person $2$ does not know person $5$.'
  },
  onlyOneNote: 'With a stack it works the same way: take two people off, ask, and put the one who is still possible back. Counting for each person who knows whom also works, but looks at all $n^2$ entries.',
  approaches: [
    {
      id: 'rule-out',
      name: 'Rule out one person per question',
      wasteful: null,
      idea: 'Put one finger on the first person and one on the last. Ask whether the first knows the last, and rule one of them out. Check whoever is left.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int celebrity(vector<vector<int>>& knows) {',
        '    int n = (int)knows.size();',
        '    int low = 0;',
        '    int high = n - 1;',
        '    while (low < high) {',
        '        if (knows[low][high] == 1) {',
        '            low++;',
        '        } else {',
        '            high--;',
        '        }',
        '    }',
        '    for (int i = 0; i < n; i++) {',
        '        if (i == low) {',
        '            continue;',
        '        }',
        '        if (knows[low][i] == 1 || knows[i][low] == 0) {',
        '            return -1;',
        '        }',
        '    }',
        '    return low;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does one question tell you for sure?',
          answer: 'One of the two people is not the celebrity.',
          choices: [
            { text: 'One of the two is out', why: 'Whatever the answer is.', right: true },
            { text: 'Who the celebrity is', why: 'One answer is not enough for that.' },
            { text: 'Nothing', why: 'Both answers rule somebody out.' }
          ],
          code: ['rule out one person per question, then check the last one'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which two loops follow each other?',
          answer: 'Rule out until one is left, then check this one.',
          choices: [
            { text: 'Rule out, then check', why: 'The last one might not be a celebrity either.', right: true },
            { text: 'Check everyone', why: 'That takes about $n^2$ looks.' },
            { text: 'Only rule out', why: 'Then you would always name someone, even if there is no celebrity.' }
          ],
          code: ['until one person is left: ask and rule one out', 'check the last one against all others'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: '`low` knows `high`. Which finger moves?',
          answer: '`low`, for a celebrity knows nobody.',
          choices: [
            { text: '`low` moves up', why: 'Person `low` is out.', right: true },
            { text: '`high` moves down', why: 'Person `high` is still possible.' },
            { text: 'Both move', why: 'Only one is ruled out.' }
          ],
          code: ['low = 0, high = n - 1', 'until they meet:', '  low knows high: low is out', '  otherwise: high is out', 'check low against all others'],
          added: [0, 1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Do you need a list of the people who are out?',
          answer: 'You do not. Those between the fingers are still possible.',
          choices: [
            { text: 'Two fingers are enough', why: 'All outside of them are out.', right: true },
            { text: 'A list of those who are out', why: 'The fingers say it.' },
            { text: 'A counter for each person', why: 'That is another way, with more looks.' }
          ],
          code: [...plan.slice(0, 5), '  check low against all others', plan[9]],
          added: [0, 1, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'What must hold in the check, for each other person $i$?',
          answer: 'The candidate does not know $i$, and $i$ knows the candidate.',
          choices: [
            { text: 'Both must hold', why: 'If one of them fails, there is no celebrity at all.', right: true },
            { text: 'One of them is enough', why: 'The definition asks for both.' },
            { text: 'Only that $i$ knows the candidate', why: 'The candidate must also know nobody.' }
          ],
          code: [...plan.slice(0, 6), ...plan.slice(7)],
          added: [5, 6, 7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why skip $i$ = candidate in the check?',
          answer: 'Whether someone knows themselves does not count.',
          choices: [
            { text: 'It is not about knowing oneself', why: 'The entry on the diagonal says nothing here.', right: true },
            { text: 'To save time', why: 'Without it the answer would be wrong.' },
            { text: 'It could be left out', why: 'The diagonal is $0$, and that would look like "does not know the candidate".' }
          ],
          code: plan,
          added: [6]
        }
      ],
      generateSteps({ knows }) {
        const steps = [];
        const n = knows.length;
        let [low, high, asks] = [0, n - 1, 0];
        const out = [];
        const push = (o, active = []) => steps.push({ items: [], grid: table(knows, active, out.flatMap((p) => knows.map((_, j) => [p, j]))), vars: { low: `p${low}`, high: `p${high}` }, ...o });
        push({ say: `Row by row: whom does this person know? Everyone from p0 to p${n - 1} is still possible.`, pseudoLine: 1, cppLine: [4, 5, 6] });
        while (low < high) {
          const yes = knows[low][high] === 1;
          const o = { say: `Does p${low} know p${high}? The table says ${knows[low][high]}.`, pseudoLine: [2, 3], cppLine: [7, 8] };
          if (asks < 3) {
            asks++;
            o.ask = ask(`p${low} ${yes ? 'knows' : 'does not know'} p${high}. Who is out?`, [`p${low}`, yes ? 'A celebrity knows nobody.' : `p${low} may still be the celebrity.`, yes], [`p${high}`, yes ? `p${high} may still be the celebrity.` : 'Everybody must know the celebrity.', !yes], ['Nobody', 'Each answer rules one of them out.']);
          }
          push(o, [[low, high]]);
          const [l, h] = [low, high];
          if (yes) { out.push(low); low++; } else { out.push(high); high--; }
          push({ say: yes ? `p${l} is out. low moves to p${low}.` : `p${h} is out. high moves to p${high}.`, pseudoLine: yes ? 3 : 4, cppLine: yes ? [8, 9] : [10, 11] }, []);
        }
        const c = low;
        push({ say: `Only p${c} is left. Now check this person against all others.`, pseudoLine: 5, cppLine: 14, ask: n === 1 ? ask('There is only one person. Does anything speak against p0?', ['Nothing does', 'There is nobody else to know or to be known by.', true], ['p0 must know somebody', 'A celebrity knows nobody.'], ['Nobody knows p0', 'There is nobody else who should.']) : ask(`Is p${c} surely a celebrity now?`, ['It still must be checked', 'Only the others are ruled out.', true], ['It is sure', 'There may be no celebrity at all.'], ['It is surely not', 'Nothing speaks against it yet.']) }, []);
        for (let i = 0; i < n; i++) {
          if (i === c) {
            push({ say: `p${i} is the candidate. Skip.`, pseudoLine: 6, cppLine: [15, 16] });
            continue;
          }
          const bad = knows[c][i] === 1 || knows[i][c] === 0;
          push({ say: `p${c} ${knows[c][i] ? 'knows' : 'does not know'} p${i}, and p${i} ${knows[i][c] ? 'knows' : 'does not know'} p${c}.${bad ? '' : ' That fits.'}`, pseudoLine: 7, cppLine: 18 }, [[c, i], [i, c]]);
          if (bad) {
            push({ say: `So p${c} is no celebrity, and all others were out already. The answer is -1.`, pseudoLine: 8, cppLine: 19, result: -1 }, [[c, i], [i, c]]);
            return steps;
          }
        }
        push({ say: `Everybody knows p${c}, and p${c} knows nobody. The answer is ${c}.`, pseudoLine: 9, cppLine: 22, result: c });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting the check at the end. There may be no celebrity.',
    'Mixing up rows and columns: `knows[i][j]` is about whom $i$ knows.',
    'Testing the candidate against themselves.'
  ],
  quiz: [
    {
      q: 'Can there be two celebrities?',
      choices: [
        { text: 'There cannot', why: 'Each would have to know the other, and a celebrity knows nobody.', right: true },
        { text: 'There can', why: 'Think of what they would have to know of each other.' },
        { text: 'Only with an even number of people', why: 'The number does not matter.' }
      ]
    },
    {
      q: 'How many questions does the first loop ask for $10$ people?',
      choices: [
        { text: '$9$', why: 'Each rules one out, and one is left.', right: true },
        { text: '$10$', why: 'The last one is not asked against themselves.' },
        { text: '$45$', why: 'That is the number of all pairs.' }
      ]
    },
    {
      q: 'There is a celebrity at the party. Can the first loop rule them out?',
      choices: [
        { text: 'It cannot', why: 'They know nobody and everyone knows them, so each answer rules out the other person.', right: true },
        { text: 'It can, if they are asked first', why: 'The answer would be "no", and the other one is out.' },
        { text: 'It can, by bad luck', why: 'Luck plays no role here.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: '$n - 1$ questions to rule out, and at most $2n$ looks for the check.',
    space: '$O(1)$',
    spaceExplain: 'Two fingers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/celebrity-problem',
    blog: null
  }
};
