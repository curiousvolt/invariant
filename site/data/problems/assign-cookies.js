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
  slug: 'assign-cookies',
  topic: 'greedy',
  title: 'Assign Cookies',
  summary: 'Each child wants a cookie of at least a certain size, and each cookie can go to one child only. How many children can be made happy?',
  defaultInput: { need: [4, 1, 7, 3], size: [2, 5, 3, 3] },
  extraInputs: [{ need: [2], size: [1] }, { need: [1, 2], size: [3] }, { need: [5, 5], size: [5, 5, 5] }],
  makeInput() {
    const list = (n) => Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 9));
    return { need: list(3 + Math.floor(Math.random() * 3)), size: list(3 + Math.floor(Math.random() * 4)) };
  },
  expected({ need, size }) {
    const go = (i, left) => (i === need.length ? 0 : Math.max(go(i + 1, left), ...left.map((s, k) => (s >= need[i] ? 1 + go(i + 1, left.filter((_, j) => j !== k)) : 0))));
    return go(0, size);
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a, const vector<int>& b) {',
    '    int best = 0, m = b.size();',
    '    for (int mask = 0; mask < (1 << a.size()); ++mask) {',
    '      vector<int> want, have = b;',
    '      for (int i = 0; i < (int)a.size(); ++i) if (mask >> i & 1) want.push_back(a[i]);',
    '      if ((int)want.size() > m) continue;',
    '      sort(want.rbegin(), want.rend());',
    '      sort(have.rbegin(), have.rend());',
    '      bool ok = true;',
    '      for (int i = 0; i < (int)want.size(); ++i) if (want[i] > have[i]) ok = false;',
    '      if (ok) best = max(best, (int)want.size());',
    '    }',
    '    return best;',
    '  };',
    '  vector<pair<vector<int>, vector<int>>> fixed = {{{1, 2, 3}, {1, 1}}, {{1, 2}, {1, 2, 3}}, {{}, {1}}, {{1}, {}}, {{9}, {8}}, {{4, 5, 1}, {6, 4, 2}}};',
    '  for (auto& f : fixed) if (happyChildren(f.first, f.second) != ref(f.first, f.second)) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<int> a(rand() % 8), b(rand() % 8);',
    '    for (int& x : a) x = 1 + rand() % 10;',
    '    for (int& x : b) x = 1 + rand() % 10;',
    '    if (happyChildren(a, b) != ref(a, b)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Do not waste a large cookie on a child who would be happy with a small one.',
    uses: [
      { title: 'Rooms and groups', detail: 'Groups of different size need rooms. Give each group the smallest room that still holds it, starting with the smallest group.' },
      { title: 'Files and disks', detail: 'Each file goes to one free block that is large enough. Using the smallest one that fits keeps large blocks free.' }
    ]
  },
  story: {
    title: 'Why the easy choice is safe',
    text: 'Take the child with the smallest wish and the smallest cookie that is enough for it. Could that be a mistake? Suppose in the best plan this cookie goes to somebody else or to nobody. Then you can give it to our child instead, and nobody ends up worse: any child who had it can take the larger cookie our child would have had. So the greedy choice never loses a happy child.'
  },
  guessFirst: {
    question: 'The wishes are $3$ and $5$, the cookies are $4$ and $4$. How many children can be happy?',
    choices: ['$1$', '$2$', '$0$'],
    correctIndex: 0,
    explanation: 'A cookie of size $4$ is enough for the wish $3$. No cookie reaches $5$, and two cookies cannot be put together.'
  },
  onlyOneNote: 'Trying every way to hand out the cookies is far too slow. Once both lists are sorted, one walk settles it.',
  approaches: [
    {
      id: 'smallest-first',
      name: 'Smallest wish, smallest cookie',
      wasteful: null,
      idea: 'Sort the wishes and the cookies. Take the cookies from small to large. Each one goes to the child with the smallest open wish if it is large enough. If it is not, it is of no use to anybody.',
      hasCallStack: false,
      pseudo: [
        'procedure happyChildren(need, size):',
        '  sort need',
        '  sort size',
        '  child = 0',
        '  for each s in size:',
        '    if child < length of need and s >= need[child]:',
        '      child = child + 1',
        '  return child'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int happyChildren(vector<int> need, vector<int> size) {',
        '    sort(need.begin(), need.end());',
        '    sort(size.begin(), size.end());',
        '    int child = 0;',
        '    for (int s : size) {',
        '        if (child < (int)need.size() && s >= need[child]) {',
        '            child++;',
        '        }',
        '    }',
        '    return child;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You have one cookie of size $5$, and the wishes are $2$ and $5$. A second cookie has size $3$. Who gets the $5$?',
          answer: 'The child with the wish $5$. The other one is happy with the $3$.',
          choices: [
            { text: 'The child who wants $5$', why: 'The small wish can be met by the small cookie.', right: true },
            { text: 'The child who wants $2$', why: 'Then the $3$ is too small for the other child.' },
            { text: 'It does not matter', why: 'One way makes two children happy, the other only one.' }
          ],
          code: ['give each child the smallest cookie that is enough'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'In which order do you go through children and cookies?',
          answer: 'Both from small to large. Then one walk is enough.',
          choices: [
            { text: 'Both sorted from small to large', why: 'The next cookie only has to be compared with one child.', right: true },
            { text: 'Cookies from large to small, children from small to large', why: 'Then large cookies go to small wishes.' },
            { text: 'In the given order', why: 'You would have to search for a fitting cookie each time.' }
          ],
          code: ['sort both lists', 'for each cookie from small to large:', '  see whether it is enough for the next child'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The cookie is too small for the child with the smallest open wish. What about the other children?',
          answer: 'Their wishes are at least as large, so it is too small for all. Put it aside.',
          choices: [
            { text: 'It is too small for them too', why: 'So this cookie makes nobody happy.', right: true },
            { text: 'It may fit a later child', why: 'Later wishes are not smaller.' },
            { text: 'The child has to wait for ever', why: 'A larger cookie comes next.' }
          ],
          code: ['sort both lists', 'for each cookie from small to large:', '  if it is enough for the next child, that child is happy', '  else put the cookie aside'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you have to remember on the way?',
          answer: 'Which child is next. All children before it are happy, so this is the count as well.',
          choices: [
            { text: 'The number of the next child', why: 'It is the answer at the end.', right: true },
            { text: 'Which cookie went to whom', why: 'Only the number of happy children is asked for.' },
            { text: 'The sum of the wishes', why: 'Sizes are never added.' }
          ],
          code: ['procedure happyChildren(need, size):', '  sort need', '  sort size', '  child = 0', '  for each s in size:', '  if s is enough for need[child], move on to the next child'],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'The next child wants $3$ and the cookie has size $3$. Give it?',
          answer: 'Give it. "At least" allows the same size.',
          choices: [
            { text: 'Give it, $3$ is enough', why: 'That is why the test is `>=`.', right: true },
            { text: 'Keep it for a larger wish', why: 'It would be too small for that one.' },
            { text: 'Wait for a $4$', why: 'That would waste size.' }
          ],
          code: ['procedure happyChildren(need, size):', '  sort need', '  sort size', '  child = 0', '  for each s in size:', '    if child < length of need and s >= need[child]:', '      child = child + 1', '  return child'],
          added: [5, 6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'There are more cookies than children. What must the loop check?',
          answer: 'That there is still a child without a cookie.',
          choices: [
            { text: '`child < length of need` before looking at the wish', why: 'Otherwise it would read past the end of the list.', right: true },
            { text: 'That the cookie is not too large', why: 'A cookie can never be too large.' },
            { text: 'Nothing, it stops by itself', why: 'The loop goes through all cookies.' }
          ],
          code: ['procedure happyChildren(need, size):', '  sort need', '  sort size', '  child = 0', '  for each s in size:', '    if child < length of need and s >= need[child]:', '      child = child + 1', '  return child'],
          added: [5, 7]
        }
      ],
      generateSteps({ need, size }) {
        const wish = [...need].sort((a, b) => a - b);
        const cookie = [...size].sort((a, b) => a - b);
        const steps = [];
        let child = 0;
        let asks = 0;
        const push = (j, o) => steps.push({ items: tiles(cookie), sorted: cookie.map((_, k) => k).filter((k) => k < j), trays: [tray('wishes', wish, child < wish.length ? [child] : []), tray('happy', wish.slice(0, child))], vars: { child }, ...o });
        push(0, { say: 'Sort both. The tiles are the cookies, the row below shows the wishes.', pseudoLine: [1, 2, 3], cppLine: [5, 6, 7] });
        cookie.forEach((s, j) => {
          const more = child < wish.length;
          const ok = more && s >= wish[child];
          if (more && asks < 3 && (j === 0 || !ok || asks < 2)) {
            asks++;
            push(j, {
              say: `The next cookie has size ${s}. The next child wants at least ${wish[child]}.`, active: [j], pseudoLine: 4, cppLine: 8,
              ask: ask(`The cookie has size ${s}, and the smallest open wish is ${wish[child]}. What do you do?`,
                ['Give it to this child', ok ? `${s} is enough for ${wish[child]}.` : `${s} is less than ${wish[child]}.`, ok],
                ['Put the cookie aside', ok ? 'It would be wasted. The child is happy with it.' : 'All other open wishes are at least as large.', !ok],
                ['Skip this child', ok ? 'The child can be made happy right now.' : 'The next cookie may be large enough for this child.'])
            });
          }
          if (ok) {
            child++;
            push(j + 1, { say: `${s} is enough for ${wish[child - 1]}. Child number ${child} is happy.`, active: [j], pseudoLine: [5, 6], cppLine: [9, 10] });
          } else push(j + 1, { say: more ? `${s} is too small for ${wish[child]}, and for all larger wishes. Put it aside.` : 'Every child is happy already.', active: [j], pseudoLine: 4, cppLine: 8 });
        });
        push(cookie.length, { say: `${child} ${child === 1 ? 'child is' : 'children are'} happy.`, pseudoLine: 7, cppLine: 13, result: child });
        return steps;
      }
    }
  ],
  slips: [
    'Going on to the next child when a cookie is too small. The child is not the problem, the cookie is.',
    'Sorting only one of the two lists.',
    'Starting with the largest cookie and the smallest wish.'
  ],
  quiz: [
    {
      q: 'Wishes [1, 2, 3], cookies [3]. How many children can be happy?',
      choices: [
        { text: '$1$', why: 'One cookie can serve one child only.', right: true },
        { text: '$3$', why: 'The cookie is large enough for each, but there is only one.' },
        { text: '$2$', why: 'Cookies are not broken into pieces.' }
      ]
    },
    {
      q: 'Wishes [2, 3], cookies [1, 1, 2]. How many children can be happy?',
      choices: [
        { text: '$1$', why: 'Only the 2 is large enough for a wish.', right: true },
        { text: '$2$', why: 'None of the cookies reaches 3.' },
        { text: '$0$', why: 'The cookie of size 2 is enough for the wish 2.' }
      ]
    },
    {
      q: 'After sorting, how many comparisons between a cookie and a wish are needed for $5$ cookies?',
      choices: [
        { text: 'At most $5$', why: 'Each cookie is compared with one child.', right: true },
        { text: 'Up to $5$ times the number of children', why: 'Only the next child in line is looked at.' },
        { text: 'Always $25$', why: 'There is one walk, not two nested ones.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log n + m \\log m)$',
    timeExplain: 'Sorting $n$ wishes and $m$ cookies takes the most time. The walk afterwards is short.',
    space: '$O(1)$',
    spaceExplain: 'One counter, besides what sorting needs.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/assign-cookies',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/greedy/assign-cookies'
  }
};
