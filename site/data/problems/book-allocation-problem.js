// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'book-allocation-problem',
  topic: 'binary-search',
  title: 'Book Allocation Problem',
  summary: 'Books stand in a row, and you know the pages of each. Give all of them to $m$ students, so that each gets at least one book and only neighbouring books. Make the largest number of pages for one student as small as possible. If there are fewer books than students, answer $-1$.',
  defaultInput: { pages: [12, 34, 67, 90], m: 2 },
  extraInputs: [{ pages: [5, 8], m: 3 }, { pages: [7], m: 1 }, { pages: [10, 10, 10], m: 3 }],
  makeInput() {
    const n = 3 + Math.floor(Math.random() * 4);
    return { pages: Array.from({ length: n }, () => 5 + Math.floor(Math.random() * 40)), m: 1 + Math.floor(Math.random() * 4) };
  },
  expected({ pages, m }) {
    if (m > pages.length) return -1;
    let best = Infinity;
    const cut = (from, left, most) => {
      if (left === 1) {
        best = Math.min(best, Math.max(most, pages.slice(from).reduce((a, b) => a + b, 0)));
        return;
      }
      for (let to = from + 1, sum = 0; to <= pages.length - left + 1; to++) cut(to, left - 1, Math.max(most, (sum += pages[to - 1])));
    };
    cut(0, m, 0);
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a, int m) {',
    '    int n = a.size();',
    '    if (m > n) return -1;',
    '    const int BIG = 1000000000;',
    '    vector<vector<int>> t(m + 1, vector<int>(n + 1, BIG));',
    '    t[0][0] = 0;',
    '    for (int p = 1; p <= m; ++p) for (int j = p; j <= n; ++j) {',
    '      int s = 0;',
    '      for (int i = j - 1; i >= p - 1; --i) { s += a[i]; t[p][j] = min(t[p][j], max(t[p - 1][i], s)); }',
    '    }',
    '    return t[m][n];',
    '  };',
    '  vector<pair<vector<int>, int>> fixed = {{{12, 34, 67, 90}, 2}, {{25, 46, 28, 49, 24}, 4}, {{5}, 2}, {{5}, 1}, {{3, 3, 3}, 3}, {{1, 1, 50}, 3}};',
    '  for (auto& f : fixed) if (fewestPages(f.first, f.second) != ref(f.first, f.second)) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<int> a(1 + rand() % 10);',
    '    for (int& x : a) x = 1 + rand() % 90;',
    '    int m = 1 + rand() % 11;',
    '    if (fewestPages(a, m) != ref(a, m)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Being fair to the busiest one: you do not share the pages evenly, you only make the heaviest pile as light as you can.',
    uses: [
      { title: 'Reading a series together', detail: 'A class reads books in a fixed order. Every student gets a run of books, and nobody should have far more to read than needed.' },
      { title: 'Backing up a disk', detail: 'Folders in a fixed order go to several drives. The fullest drive decides how large the drives must be.' }
    ]
  },
  story: {
    title: 'One more rule, same answer',
    text: 'Here each student must get at least one book. The test in this lesson ignores that and only counts how many students a limit needs. Is that a mistake? If the limit works with fewer students, take one book away from somebody who has several and give it to a student with none. No pile grows. So the rule costs nothing, as long as there are enough books.'
  },
  guessFirst: {
    question: 'Books with $10$, $20$, $30$ and $40$ pages, and two students. What is the smallest possible largest pile?',
    choices: ['$50$ pages', '$60$ pages', '$70$ pages'],
    correctIndex: 1,
    explanation: 'Neighbouring books only: $10 + 20 + 30 = 60$ against $40$. The other cuts give $70$ and $90$. $50$ would need the first and the last book together.'
  },
  onlyOneNote: 'The slow way raises the limit page by page with the same test. "Split Array - Largest Sum" shows it. Here the new part is the case with too few books.',
  approaches: [
    {
      id: 'search-limit',
      name: 'Binary search on the limit',
      wasteful: null,
      idea: 'Choose a limit of pages. Fill one student after the other up to the limit and count the students. The smallest limit that needs at most $m$ students is the answer.',
      hasCallStack: false,
      pseudo: [
        'procedure studentsNeeded(pages, limit):',
        '  students = 1',
        '  load = 0',
        '  for each p in pages:',
        '    if load + p > limit:',
        '      students = students + 1',
        '      load = p',
        '    else:',
        '      load = load + p',
        '  return students',
        'procedure fewestPages(pages, m):',
        '  if m > length of pages:',
        '    return -1',
        '  low = max(pages)',
        '  high = 0',
        '  for each p in pages:',
        '    high = high + p',
        '  while low < high:',
        '    mid = low + (high - low) / 2',
        '    if studentsNeeded(pages, mid) <= m:',
        '      high = mid',
        '    else:',
        '      low = mid + 1',
        '  return low'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int studentsNeeded(const vector<int>& pages, int limit) {',
        '    int students = 1;',
        '    int load = 0;',
        '    for (int p : pages) {',
        '        if (load + p > limit) {',
        '            students++;',
        '            load = p;',
        '        } else {',
        '            load += p;',
        '        }',
        '    }',
        '    return students;',
        '}',
        '',
        'int fewestPages(const vector<int>& pages, int m) {',
        '    if (m > (int)pages.size()) {',
        '        return -1;',
        '    }',
        '    int low = 0;',
        '    int high = 0;',
        '    for (int p : pages) {',
        '        low = max(low, p);',
        '        high += p;',
        '    }',
        '    while (low < high) {',
        '        int mid = low + (high - low) / 2;',
        '        if (studentsNeeded(pages, mid) <= m) {',
        '            high = mid;',
        '        } else {',
        '            low = mid + 1;',
        '        }',
        '    }',
        '    return low;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'The answer is a number of pages. How do you turn the task into an easy question about such a number?',
          answer: 'Take it as a limit: "Can the books be shared so that nobody has more than this?"',
          choices: [
            { text: '"Is this limit enough for $m$ students?"', why: 'That can be answered with one walk along the books.', right: true },
            { text: '"Which books does the first student get?"', why: 'That depends on the answer you are looking for.' },
            { text: '"How many pages are there per student?"', why: 'The average ignores that books cannot be cut.' }
          ],
          code: ['guess a limit of pages; check how many students it takes; halve'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How do you find the number of students for one limit?',
          answer: 'Walk along the books. Keep adding to the same student until the next book would be too much.',
          choices: [
            { text: 'Fill each student up before calling the next', why: 'Full piles leave the least for the others.', right: true },
            { text: 'Give each student the same number of books', why: 'The books differ in length.' },
            { text: 'Give the longest book to the first student', why: 'The order of the books is fixed.' }
          ],
          code: ['for each p in pages:', '  add it to this student if it fits, else call the next student'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The limit is $100$, the student has $46$ pages, and the next book has $67$. What now?',
          answer: '$113$ is too much. A new student starts, and has $67$ pages now.',
          choices: [
            { text: 'One more student, who starts with $67$ pages', why: '`load` is set to this book, not to $0$.', right: true },
            { text: 'One more student, who starts with $0$ pages', why: 'Then the book of $67$ pages would be lost.' },
            { text: 'The same student takes it', why: 'That would break the limit.' }
          ],
          code: ['procedure studentsNeeded(pages, limit):', '  students = 1', '  load = 0', '  for each p in pages:', '    if load + p > limit:', '      students = students + 1', '      load = p', '    else:', '      load = load + p', '  return students'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Between which two numbers does the answer lie?',
          answer: 'Between the longest book and the sum of all books.',
          choices: [
            { text: 'The longest book and the sum of all books', why: 'Somebody has to read the longest book, and one student alone reads all.', right: true },
            { text: 'The shortest book and the longest book', why: 'With few students, piles are larger than any single book.' },
            { text: '$0$ and the longest book', why: 'The longest book is the smallest possible limit, not the largest.' }
          ],
          code: ['procedure studentsNeeded(pages, limit):', '  students = 1', '  load = 0', '  for each p in pages:', '    if load + p > limit:', '      students = students + 1', '      load = p', '    else:', '      load = load + p', '  return students', 'low = max(pages)', 'high = sum of all pages', '  test the middle limit and drop a half'],
          added: [10, 11, 12]
        },
        {
          label: '5. The decision (condition)',
          question: 'For the middle limit, $3$ students are needed and there are $2$. What do you do?',
          answer: 'The limit is too small. Look at larger ones: `low = mid + 1`.',
          choices: [
            { text: 'Raise the limit', why: 'Larger piles need fewer students.', right: true },
            { text: 'Lower the limit', why: 'Smaller piles need even more students.' },
            { text: 'Return $-1$', why: 'A larger limit will work, at the latest the sum of all books.' }
          ],
          code: ['procedure studentsNeeded(pages, limit):', '  students = 1', '  load = 0', '  for each p in pages:', '    if load + p > limit:', '      students = students + 1', '      load = p', '    else:', '      load = load + p', '  return students', '  low = max(pages)', '  high = 0', '  for each p in pages:', '    high = high + p', '  while low < high:', '    mid = low + (high - low) / 2', '    if studentsNeeded(pages, mid) <= m:', '      high = mid', '    else:', '      low = mid + 1', '  return low'],
          added: [10, 11, 13, 14, 15, 16, 17, 19, 20]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'There are $3$ students and $2$ books. What is the answer?',
          answer: '$-1$. Each student must get a book, and there are not enough.',
          choices: [
            { text: '$-1$, checked before the search', why: 'The search itself would not notice it.', right: true },
            { text: 'The longest book', why: 'Then one student has nothing, which is not allowed here.' },
            { text: '$0$', why: 'Two students would still have to read.' }
          ],
          code: ['procedure studentsNeeded(pages, limit):', '  students = 1', '  load = 0', '  for each p in pages:', '    if load + p > limit:', '      students = students + 1', '      load = p', '    else:', '      load = load + p', '  return students', 'procedure fewestPages(pages, m):', '  if m > length of pages:', '    return -1', '  low = max(pages)', '  high = 0', '  for each p in pages:', '    high = high + p', '  while low < high:', '    mid = low + (high - low) / 2', '    if studentsNeeded(pages, mid) <= m:', '      high = mid', '    else:', '      low = mid + 1', '  return low'],
          added: [10, 11, 12]
        }
      ],
      generateSteps({ pages, m }) {
        const steps = [];
        const n = pages.length;
        let low = Math.max(...pages);
        let high = pages.reduce((a, b) => a + b, 0);
        const share = (limit) => {
          const out = [];
          let load = Infinity;
          pages.forEach((p, i) => {
            if (load + p > limit) {
              out.push([]);
              load = 0;
            }
            load += p;
            out.at(-1).push(i);
          });
          return out;
        };
        const push = (o, limit) => {
          const parts = limit === undefined ? [] : share(limit);
          steps.push({
            items: pages.map((val, id) => ({ id, val })),
            special: Object.fromEntries(parts.flatMap((p, j) => p.map((i) => [i, `S${j + 1}`]))),
            trays: [{ label: limit === undefined ? 'pages for each student' : `pages for each student, at most ${limit}`, items: parts.map((p, j) => ({ id: `w${j}`, val: `S${j + 1}: ${p.reduce((t, i) => t + pages[i], 0)}` })), active: parts.map((_, j) => j).filter((j) => j >= m) }],
            vars: { m, low, high }, ...o
          });
        };
        if (m > n) {
          push({ say: `There are ${n} books and ${m} students, and each student must get one.`, pseudoLine: [11, 12], cppLine: [19, 20], ask: ask(`${n} books, ${m} students, and each must get at least one book. What is the answer?`, ['-1', 'There are not enough books for everyone.', true], [`${low}`, 'Somebody would be left without a book.'], [`${high}`, 'That is one student with all the books.']) });
          push({ say: 'That is not possible. Return -1.', pseudoLine: [11, 12], cppLine: [19, 20], result: -1 });
          return steps;
        }
        push({ say: `${m} ${m === 1 ? 'student' : 'students'}. The limit is at least ${low}, the longest book, and at most ${high}, all pages together.`, pseudoLine: [13, 14, 15, 16], cppLine: [22, 23, 24, 25, 26] });
        let asks = 0;
        while (low < high) {
          const mid = low + Math.floor((high - low) / 2);
          const need = share(mid).length;
          const ok = need <= m;
          push({ say: `Limit ${mid}: fill the students from the left. ${need} ${need === 1 ? 'is' : 'are'} needed.`, vars: { m, low, high, mid, students: need }, pseudoLine: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], cppLine: [4, 5, 6, 7, 8, 9, 10, 11, 12, 15] }, mid);
          if (asks < 3) {
            asks++;
            push({
              say: `Limit ${mid} needs ${need} ${need === 1 ? 'student' : 'students'}, and there ${m === 1 ? 'is 1' : `are ${m}`}.`, vars: { m, low, high, mid, students: need }, pseudoLine: 18, cppLine: 29,
              ask: ask(`With at most ${mid} pages each, ${need} ${need === 1 ? 'student is' : 'students are'} needed. There ${m === 1 ? 'is 1' : `are ${m}`}. What do you do?`,
                ['Try a lower limit', ok ? `${mid} is enough, and a lower one may be enough too.` : 'A lower limit needs at least as many students.', ok],
                ['Try a higher limit', ok ? 'It would be enough, but the largest pile should be small.' : `${mid} is too small, and larger piles need fewer students.`, !ok],
                ['Return -1', 'There are enough books, so some limit works.'])
            }, mid);
          }
          if (ok) high = mid;
          else low = mid + 1;
          push(ok ? { say: `${mid} is enough. Keep it and look lower.`, pseudoLine: [19, 20], cppLine: [30, 31] } : { say: `${mid} is too small. Drop it and everything below.`, pseudoLine: [21, 22], cppLine: [32, 33] }, mid);
        }
        push({ say: `One limit is left. Nobody has to read more than ${low} pages.`, pseudoLine: 23, cppLine: 36, result: low }, low);
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting the case with more students than books.',
    'Starting a new student with $0$ pages and losing the book that did not fit.',
    'Starting the search below the longest book.'
  ],
  quiz: [
    {
      q: 'Books [10, 20, 30] and $3$ students. What is the answer?',
      choices: [
        { text: '$30$', why: 'Each gets one book, and the longest one counts.', right: true },
        { text: '$20$', why: 'The average does not help the one with 30 pages.' },
        { text: '$60$', why: 'That is all books for one student.' }
      ]
    },
    {
      q: 'Books [15, 17, 20] and $2$ students. What is the answer?',
      choices: [
        { text: '$32$', why: '15 + 17 against 20. The other cut gives 37.', right: true },
        { text: '$26$', why: 'Half of all pages is not possible without cutting a book.' },
        { text: '$35$', why: '15 and 20 are not neighbours.' }
      ]
    },
    {
      q: 'For some limit only $2$ of $4$ students are needed, and there are $6$ books. Is the limit enough?',
      choices: [
        { text: 'It is', why: 'Books can be moved to the students without one, and no pile grows.', right: true },
        { text: 'It is not, because two students have nothing', why: 'Split a pile of several books. It only gets smaller.' },
        { text: 'Only if all books are equally long', why: 'The lengths do not matter here.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log s)$',
    timeExplain: 'One test walks along the $n$ books. If all pages together are $s$, about $\\log_2 s$ tests are needed.',
    space: '$O(1)$',
    spaceExplain: 'One counter and one sum.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/book-allocation-problem',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search/book-allocation-problem'
  }
};
