// One labelled row under the stage.
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'job-sequencing-problem',
  topic: 'greedy',
  title: 'Job sequencing Problem',
  summary: 'Each job takes one day, pays a profit, and must be finished by its deadline. Only one job can be done per day. Choose jobs for the largest total profit, and return how many jobs you do and what they pay.',
  defaultInput: { jobs: [[2, 100], [1, 19], [2, 27], [1, 25], [3, 15]] },
  extraInputs: [{ jobs: [[1, 5]] }, { jobs: [[1, 5], [1, 9], [1, 7]] }, { jobs: [[4, 20], [1, 10], [1, 40], [1, 30]] }],
  makeInput() {
    const n = 4 + Math.floor(Math.random() * 3);
    const pays = Array.from({ length: 12 }, (_, i) => (i + 1) * 5).sort(() => Math.random() - 0.5);
    return { jobs: Array.from({ length: n }, (_, i) => [1 + Math.floor(Math.random() * 4), pays[i]]) };
  },
  expected({ jobs }) {
    let best = [0, 0];
    for (let m = 0; m < 1 << jobs.length; m++) {
      const take = jobs.filter((_, i) => (m >> i) & 1).sort((a, b) => a[0] - b[0]);
      const pay = take.reduce((t, j) => t + j[1], 0);
      if (take.every((j, i) => j[0] > i) && pay > best[1]) best = [take.length, pay];
    }
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](vector<vector<int>> jobs) {',
    '    vector<int> best = {0, 0};',
    '    sort(jobs.begin(), jobs.end());',
    '    for (int m = 0; m < (1 << jobs.size()); ++m) {',
    '      int day = 0, pay = 0;',
    '      bool ok = true;',
    '      for (int i = 0; i < (int)jobs.size(); ++i) if (m >> i & 1) { if (jobs[i][0] < ++day) ok = false; pay += jobs[i][1]; }',
    '      if (ok && pay > best[1]) best = {day, pay};',
    '    }',
    '    return best;',
    '  };',
    '  if (bestJobs({{4, 20}, {1, 10}, {1, 40}, {1, 30}}) != vector<int>{2, 60}) return 1;',
    '  if (bestJobs({{2, 100}, {1, 19}, {2, 27}, {1, 25}, {1, 15}}) != vector<int>{2, 127}) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = 1 + rand() % 9;',
    '    vector<vector<int>> jobs;',
    '    for (int i = 0; i < n; ++i) jobs.push_back({1 + rand() % 6, 1 + rand() % 50});',
    '    if (bestJobs(jobs) != ref(jobs)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Put the best paid job on the latest day that is still in time, and keep the early days free for the impatient ones.',
    uses: [
      { title: 'Orders in a workshop', detail: 'One machine, one order per day, and customers who will not wait. Which orders do you accept?' },
      { title: 'Homework with deadlines', detail: 'If there is not enough time for everything, do what counts most, as late as allowed, and use the early days for things due soon.' }
    ]
  },
  story: {
    title: 'As late as possible is a favour to the others',
    text: 'A job with deadline $3$ can be done on day $1$, $2$ or $3$. If you put it on day $1$, you block the only day of a job that is due on day $1$. On day $3$ it blocks nothing that you could need more urgently. So the late day costs nothing and may save another job.'
  },
  guessFirst: {
    question: 'Two jobs: one is due on day $2$ and pays $50$, one is due on day $1$ and pays $40$. How much can you earn?',
    choices: ['$50$', '$90$', '$40$'],
    correctIndex: 1,
    explanation: 'Do the $40$ on day $1$ and the $50$ on day $2$. If the $50$ took day $1$, the other one would be too late.'
  },
  onlyOneNote: 'Trying all choices of jobs needs $2^n$ attempts. Taking the best paid job first is proved to be right, so one method is enough.',
  approaches: [
    {
      id: 'best-pay-first',
      name: 'Best pay first, latest free day',
      wasteful: null,
      idea: 'Go through the jobs from the best paid to the worst. Give each the latest free day up to its deadline. If there is none, leave the job out.',
      hasCallStack: false,
      pseudo: [
        'procedure bestJobs(jobs):',
        '  sort jobs by profit, largest first',
        '  last = largest deadline',
        '  used = array of size last + 1 filled with false',
        '  count = 0',
        '  total = 0',
        '  for each (deadline, profit) in jobs:',
        '    day = deadline',
        '    while day > 0 and used[day]:',
        '      day = day - 1',
        '    if day > 0:',
        '      used[day] = true',
        '      count = count + 1',
        '      total = total + profit',
        '  return [count, total]'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'vector<int> bestJobs(vector<vector<int>> jobs) {',
        '    sort(jobs.begin(), jobs.end(), [](const vector<int>& a, const vector<int>& b) { return a[1] > b[1]; });',
        '    int last = 0;',
        '    for (const vector<int>& job : jobs) {',
        '        last = max(last, job[0]);',
        '    }',
        '    vector<bool> used(last + 1, false);',
        '    int count = 0;',
        '    int total = 0;',
        '    for (const vector<int>& job : jobs) {',
        '        int day = job[0];',
        '        while (day > 0 && used[day]) {',
        '            day--;',
        '        }',
        '        if (day > 0) {',
        '            used[day] = true;',
        '            count++;',
        '            total += job[1];',
        '        }',
        '    }',
        '    return {count, total};',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'There is one free day and three jobs that could use it. Which one do you take?',
          answer: 'The one that pays most.',
          choices: [
            { text: 'The best paid one', why: 'Each job takes exactly one day, so only the pay differs.', right: true },
            { text: 'The one with the earliest deadline', why: 'It may pay almost nothing.' },
            { text: 'The first in the list', why: 'The order of the list has no meaning.' }
          ],
          code: ['take the best paid jobs first, each on a day before its deadline'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Take the next best paid job and look for a day for it.',
          choices: [
            { text: 'One job after the other, from best to worst pay', why: 'Each is either placed or left out for good.', right: true },
            { text: 'One day after the other, from the first to the last', why: 'Then you would have to search all jobs for each day.' },
            { text: 'Moving the jobs that are already placed', why: 'A job that has a day keeps it.' }
          ],
          code: ['sort the jobs by profit, best first', 'for each job in this order:', '  look for a free day up to its deadline'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A job is due on day $4$, and days $2$ and $4$ are free. Which day do you give it?',
          answer: 'Day $4$, the latest free one.',
          choices: [
            { text: 'Day $4$', why: 'Day $2$ stays free for a job that cannot wait until day $4$.', right: true },
            { text: 'Day $2$', why: 'A later job with deadline $2$ would find nothing.' },
            { text: 'Both', why: 'A job takes one day.' }
          ],
          code: ['sort the jobs by profit, best first', 'for each job in this order:', '  start at its deadline and go back to the first free day', '  if there is one, take the job'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How do you know which days are taken?',
          answer: 'Keep a list with one mark per day, up to the largest deadline.',
          choices: [
            { text: 'One mark for each day', why: 'Then "is this day free?" is a single look.', right: true },
            { text: 'The number of jobs taken', why: 'It does not tell which days are free.' },
            { text: 'The profit for each day', why: 'Free or taken is all you need for the search.' }
          ],
          code: ['  sort jobs by profit, largest first', '  last = largest deadline', '  used = array of size last + 1 filled with false', 'for each job in this order:', '  start at its deadline and go back to the first free day', '  if there is one, take the job'],
          added: [0, 1, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'All days up to the deadline are taken. What do you do with the job?',
          answer: 'Leave it out. Those days hold jobs that pay at least as much.',
          choices: [
            { text: 'Leave it out', why: 'Everything placed before pays at least as much, so replacing one brings nothing.', right: true },
            { text: 'Put it on the next day after the deadline', why: 'Then it is too late and pays nothing.' },
            { text: 'Throw out the job on day $1$', why: 'That one pays at least as much.' }
          ],
          code: ['procedure bestJobs(jobs):', '  sort jobs by profit, largest first', '  last = largest deadline', '  used = array of size last + 1 filled with false', '  count = 0', '  total = 0', '  for each (deadline, profit) in jobs:', '    day = deadline', '    while day > 0 and used[day]:', '      day = day - 1', '    if day > 0:', '      used[day] = true', '      count = count + 1', '      total = total + profit', '  return [count, total]'],
          added: [0, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why does the search for a free day stop at day $1$ and not at day $0$?',
          answer: 'Day $0$ does not exist. If `day` reaches $0$, there was no free day.',
          choices: [
            { text: '`day = 0` means "no free day"', why: 'The first working day is day $1$.', right: true },
            { text: 'Day $0$ is always taken', why: 'It is never used at all.' },
            { text: 'The deadline can be $0$', why: 'Every deadline is at least $1$.' }
          ],
          code: ['procedure bestJobs(jobs):', '  sort jobs by profit, largest first', '  last = largest deadline', '  used = array of size last + 1 filled with false', '  count = 0', '  total = 0', '  for each (deadline, profit) in jobs:', '    day = deadline', '    while day > 0 and used[day]:', '      day = day - 1', '    if day > 0:', '      used[day] = true', '      count = count + 1', '      total = total + profit', '  return [count, total]'],
          added: [8, 10]
        }
      ],
      generateSteps({ jobs: given }) {
        const jobs = given.map((j, id) => ({ id, due: j[0], pay: j[1] })).sort((a, b) => b.pay - a.pay);
        const last = Math.max(...jobs.map((j) => j.due));
        const days = Array(last + 1).fill(null);
        const steps = [];
        let count = 0;
        let total = 0;
        let asks = 0;
        const push = (k, o, hot = []) => steps.push({
          items: jobs.map((j) => ({ id: j.id, val: j.pay })), special: Object.fromEntries(jobs.map((j, i) => [i, `by ${j.due}`])), sorted: jobs.map((_, i) => i).filter((i) => i < k),
          trays: [tray('day', days.slice(1).map((_, i) => i + 1), hot.map((d) => d - 1)), tray('job on that day', days.slice(1).map((x) => (x === null ? 'free' : x)))], vars: { count, total }, ...o
        });
        push(0, { say: 'Sort the jobs by pay, best first. Below each tile is its deadline.', pseudoLine: [1, 2, 3, 4, 5], cppLine: [5, 6, 7, 8, 10, 11, 12] });
        jobs.forEach((j, k) => {
          let day = j.due;
          while (day > 0 && days[day] !== null) day--;
          if (asks < 3 && (k === 0 || day !== j.due)) {
            asks++;
            push(k, {
              say: `The next job pays ${j.pay} and is due by day ${j.due}.`, active: [k], pseudoLine: [6, 7], cppLine: [13, 14],
              ask: ask(`A job pays ${j.pay} and is due by day ${j.due}. Look at the free days. What do you do?`,
                [day ? `Put it on day ${day}` : 'Leave it out', day ? 'That is the latest free day that is in time.' : 'All days up to its deadline are taken.', true],
                day ? ['Leave it out', 'There is still a free day in time.'] : [`Put it on day ${last + 1}`, 'That is after its deadline.'],
                day > 1 ? ['Put it on day 1', 'That works for this job, but a job due on day 1 may need that day.'] : [`Take back the job on day ${j.due}`, 'That one pays more.'])
            }, [j.due]);
          }
          if (day !== j.due) push(k, { say: `Day ${j.due} is taken. Go back: ${day ? `day ${day} is free` : 'no earlier day is free'}.`, active: [k], pseudoLine: [8, 9], cppLine: [15, 16] }, [day || 1]);
          if (day) {
            days[day] = j.pay;
            count++;
            total += j.pay;
            push(k + 1, { say: `The job that pays ${j.pay} goes to day ${day}. The total is ${total}.`, active: [k], pseudoLine: [10, 11, 12, 13], cppLine: [18, 19, 20, 21] }, [day]);
          } else push(k + 1, { say: `Leave out the job that pays ${j.pay}.`, active: [k], pseudoLine: [6, 7], cppLine: [13, 14] });
        });
        push(jobs.length, { say: `${count} ${count === 1 ? 'job' : 'jobs'} with a total of ${total}.`, pseudoLine: 14, cppLine: 24, result: [count, total] });
        return steps;
      }
    }
  ],
  slips: [
    'Giving a job the first free day instead of the latest one.',
    'Sorting by deadline. A badly paid urgent job could then push out a well paid one.',
    'Counting day $0$ as a free day.'
  ],
  quiz: [
    {
      q: 'Three jobs are all due on day $1$ and pay $5$, $9$ and $7$. What is the result?',
      choices: [
        { text: 'One job with the profit $9$', why: 'Only one job can be done on day 1.', right: true },
        { text: 'Three jobs with the profit $21$', why: 'Two of them would be late.' },
        { text: 'One job with the profit $5$', why: 'The best paid one comes first.' }
      ]
    },
    {
      q: 'The largest deadline is $4$ and there are $10$ jobs. How many can be done at most?',
      choices: [
        { text: '$4$', why: 'There is one job per day, and after day 4 all are late.', right: true },
        { text: '$10$', why: 'There are not enough days.' },
        { text: '$5$', why: 'Days are counted from 1 to 4.' }
      ]
    },
    {
      q: 'A job due by day $3$ is placed on day $3$. Later, a job due by day $1$ comes up. What is good about the first choice?',
      choices: [
        { text: 'Day $1$ is still free', why: 'That is the only day the second job can use.', right: true },
        { text: 'The first job pays more on day $3$', why: 'The pay does not depend on the day.' },
        { text: 'Nothing, it could just as well be on day $1$', why: 'Then the second job would be lost.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log n + n \\cdot d)$',
    timeExplain: 'Sorting, and for each of the $n$ jobs a search through at most $d$ days, the largest deadline.',
    space: '$O(d)$',
    spaceExplain: 'One mark for each day.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/job-sequencing-problem',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/greedy/job-sequencing-problem'
  }
};
