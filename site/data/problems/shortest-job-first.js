// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure averageWait(jobs):',
  '  sort jobs in increasing order',
  '  clock = 0, total = 0',
  '  for each job in jobs:',
  '    total = total + clock',
  '    clock = clock + job',
  '  return total // number of jobs'
];

export default {
  slug: 'shortest-job-first',
  topic: 'greedy',
  title: 'Shortest Job First',
  summary: 'A machine does one job at a time, and all jobs are there at the start. Job $i$ takes `jobs[i]` minutes. Choose the order so that the average waiting time is as small as possible, and return this average, rounded down.',
  defaultInput: { jobs: [4, 3, 7, 1, 2] },
  extraInputs: [{ jobs: [5] }, { jobs: [9, 1] }, { jobs: [3, 3, 3] }],
  makeInput() {
    return { jobs: Array.from({ length: 3 + Math.floor(Math.random() * 3) }, () => 1 + Math.floor(Math.random() * 9)) };
  },
  expected({ jobs }) {
    // try every order
    let best = Infinity;
    const go = (left, clock, total) => {
      if (!left.length) best = Math.min(best, total);
      left.forEach((x, i) => go([...left.slice(0, i), ...left.slice(i + 1)], clock + x, total + clock));
    };
    go(jobs, 0, 0);
    return Math.floor(best / jobs.length);
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a(1 + rand() % 6);',
    '    for (int& x : a) x = 1 + rand() % 9;',
    '    vector<int> b = a;',
    '    sort(b.begin(), b.end());',
    '    long long best = 1e18;',
    '    do { long long clock = 0, total = 0; for (int x : b) { total += clock; clock += x; } best = min(best, total); } while (next_permutation(b.begin(), b.end()));',
    '    if (averageWait(a) != best / (long long)a.size()) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'At the copier, one person has $200$ pages and you have one. Everybody knows who should go first. Why, exactly?',
    uses: [
      { title: 'Computers', detail: 'Programs share a processor. Doing short tasks first keeps the average wait low.' },
      { title: 'Your own list', detail: 'If many people wait for answers from you, the quick ones first make more people happy sooner.' }
    ]
  },
  story: {
    title: 'Everyone behind you waits for you',
    text: 'The first job is waited for by all the others, the second by all but one, and so on. So the time of the first job counts many times in the total, and the time of the last one not at all. Then the shortest job should come first, and the longest last. If somewhere a longer job stands right before a shorter one, swap them: the shorter one now waits less, and by more than the longer one waits longer.'
  },
  guessFirst: {
    question: 'The jobs take $1$ and $10$ minutes. What is the total waiting time in the better order?',
    choices: ['$1$', '$10$', '$11$'],
    correctIndex: 0,
    explanation: 'First the short one: it waits $0$, and the long one waits $1$.'
  },
  onlyOneNote: 'Trying all orders gives the same answer, but already for $15$ jobs there are more than a trillion of them.',
  approaches: [
    {
      id: 'sort',
      name: 'Shortest first',
      wasteful: null,
      idea: 'Sort the jobs by their length. Each job waits as long as all the jobs before it take together.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <vector>',
        'using namespace std;',
        '',
        'long long averageWait(vector<int> jobs) {',
        '    sort(jobs.begin(), jobs.end());',
        '    long long clock = 0;',
        '    long long total = 0;',
        '    for (int job : jobs) {',
        '        total += clock;',
        '        clock += job;',
        '    }',
        '    return total / (long long)jobs.size();',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which job should come first?',
          answer: 'The shortest, for all others wait for it.',
          choices: [
            { text: 'The shortest', why: 'Its time is added to the wait of everyone else.', right: true },
            { text: 'The longest', why: 'Then everyone waits for a long time.' },
            { text: 'The order does not matter', why: 'The end is the same, but the waiting is not.' }
          ],
          code: ['do the jobs from short to long and add up the waiting'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats after sorting?',
          answer: 'One job after the other.',
          choices: [
            { text: 'One round per job', why: 'Each job has one waiting time.', right: true },
            { text: 'One round per minute', why: 'You can jump to the end of a job.' },
            { text: 'One round per pair of jobs', why: 'Adding up is enough.' }
          ],
          code: ['sort the jobs', 'for each job: add its waiting time'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How long does a job wait?',
          answer: 'Until all the jobs before it are done.',
          choices: [
            { text: 'As long as the clock shows', why: 'The clock stands at the end of the job before.', right: true },
            { text: 'As long as it takes itself', why: 'That is working, not waiting.' },
            { text: 'As long as the job before it takes', why: 'All the earlier ones count too.' }
          ],
          code: ['sort the jobs', 'for each job:', '  total = total + clock', '  clock = clock + job'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'The clock and the total wait.',
          choices: [
            { text: '`clock` and `total`', why: 'Both start at $0$.', right: true },
            { text: 'The wait of each job in a list', why: 'Only the sum is needed.' },
            { text: 'Only the clock', why: 'Then the waiting times would be lost.' }
          ],
          code: ['procedure averageWait(jobs):', '  sort the jobs', '  clock = 0, total = 0', '  for each job in jobs:', '    total = total + clock', '    clock = clock + job'],
          added: [0, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why add to `total` before moving the clock?',
          answer: 'A job waits only until it starts, not until it ends.',
          choices: [
            { text: 'The clock must still show the start of this job', why: 'After moving, it shows the end.', right: true },
            { text: 'The order does not matter', why: 'The other way round, the job\'s own time would be counted as waiting.' },
            { text: 'To avoid large numbers', why: 'It is about the right moment.' }
          ],
          code: plan.slice(0, 6),
          added: [1, 4, 5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'There is one job. What is the average wait?',
          answer: '$0$. It starts at once.',
          choices: [
            { text: '$0$', why: 'The clock shows $0$ when it starts.', right: true },
            { text: 'The length of the job', why: 'It does not wait for itself.' },
            { text: '$1$', why: 'There is nothing before it.' }
          ],
          code: plan,
          added: [6]
        }
      ],
      generateSteps({ jobs }) {
        const steps = [];
        const order = jobs.map((_, i) => i).sort((x, y) => jobs[x] - jobs[y] || x - y);
        const n = jobs.length;
        const waits = [];
        let [clock, total, asks] = [0, 0, 0];
        const push = (at, list, o) => steps.push({ items: list.map((i) => ({ id: i, val: jobs[i] })), active: at === null ? [] : [at], sorted: at === null ? [] : list.map((_, k) => k).filter((k) => k < at), trays: [{ label: 'waiting times', items: waits.map((val, i) => ({ id: i, val })), active: [] }], vars: { clock, total }, ...o });
        push(null, jobs.map((_, i) => i), { say: 'All jobs are there at the start. Which order is best?', pseudoLine: 0, cppLine: 4, ...(n === 1 ? { ask: ask('There is one job. How long does it wait?', ['0', 'It starts at once.', true], [`${jobs[0]}`, 'That is how long it works.'], ['1', 'There is nothing before it.']) } : {}) });
        push(null, order, { say: 'Sort them: the shortest first.', pseudoLine: 1, cppLine: 5 });
        push(null, order, { say: 'The clock and the total start at 0.', pseudoLine: 2, cppLine: [6, 7] });
        order.forEach((i, k) => {
          const job = jobs[i];
          const o = { say: `Job ${k + 1} starts. It takes ${job}.`, pseudoLine: 3, cppLine: 8 };
          if (asks < 3 && k > 0) {
            asks++;
            const pool = [[`${job}`, 'That is how long it works.'], [`${jobs[order[k - 1]]}`, 'All jobs before it count, not only the last one.'], [`${clock + job}`, 'That is when it ends.'], [`${clock + job + 1}`, 'Read the clock.']].filter(([t], p, list) => t !== `${clock}` && list.findIndex(([u]) => u === t) === p).slice(0, 2);
            o.ask = ask(`The jobs before took ${order.slice(0, k).map((x) => jobs[x]).join(' + ')}. How long did this job wait?`, [`${clock}`, 'It waited for all of them.', true], ...pool);
          }
          push(k, order, o);
          total += clock;
          waits.push(clock);
          const was = clock;
          clock += job;
          push(k, order, { say: `It waited ${was}. The total is ${total}, and the clock goes to ${clock}.`, pseudoLine: [4, 5], cppLine: [9, 10] });
        });
        const result = Math.floor(total / n);
        push(null, order, { say: `The total is ${total} for ${n} ${n === 1 ? 'job' : 'jobs'}. The average${total % n ? ', rounded down,' : ''} is ${result}.`, pseudoLine: 6, cppLine: 12, result });
        return steps;
      }
    }
  ],
  slips: [
    'Moving the clock first and counting the job\'s own time as waiting.',
    'Forgetting to sort.',
    'Adding up in an `int`. With many jobs the total gets too large.'
  ],
  quiz: [
    {
      q: 'Jobs of $2$, $5$ and $3$ minutes, in the best order. What is the total wait?',
      choices: [
        { text: '$7$', why: '$0 + 2 + 5$, for $2$ and then $2 + 3$.', right: true },
        { text: '$10$', why: 'That is when the last job ends.' },
        { text: '$9$', why: 'That comes out in the order $2, 5, 3$: $0 + 2 + 7$.' }
      ]
    },
    {
      q: 'When is the last job done?',
      choices: [
        { text: 'At the same time in every order', why: 'The total work does not change.', right: true },
        { text: 'Earlier if short jobs come first', why: 'Only the waiting changes.' },
        { text: 'Later if short jobs come first', why: 'The sum is always the same.' }
      ]
    },
    {
      q: 'What is unfair about this rule if new jobs keep coming?',
      choices: [
        { text: 'A long job may wait for ever', why: 'There may always be a shorter one.', right: true },
        { text: 'Short jobs wait too long', why: 'They come first.' },
        { text: 'The average gets worse', why: 'The average is just what it is good at.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log n)$',
    timeExplain: 'Sorting takes the most time. The walk after it is $O(n)$.',
    space: '$O(1)$',
    spaceExplain: 'Two numbers, apart from the sorted jobs.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/shortest-job-first',
    blog: null
  }
};
