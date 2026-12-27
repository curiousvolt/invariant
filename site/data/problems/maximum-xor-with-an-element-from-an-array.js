// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

const plan = [
  'procedure answerAll(nums, queries):',
  '  sort nums; go through the queries (x, m) in the order of their limits m',
  '  trie = empty, k = 0',
  '  for each query (x, m) in this order:',
  '    while k < length of nums and nums[k] <= m:',
  '      put nums[k] into the trie, k = k + 1',
  '    if the trie is empty:',
  '      answer of this query = -1',
  '    else:',
  '      answer of this query = largest XOR of x with a number in the trie',
  '  return the answers in the order of the questions'
];

// The tree as a picture. Below each last node stands the number.
const picture = (root, active = [], found = []) => {
  const nodes = [];
  const edges = [];
  const go = (node) => {
    nodes.push({ id: node.id, val: node.c, ...(node.num === undefined ? {} : { tag: `${node.num}` }) });
    for (const c of [0, 1]) {
      if (!node.child[c]) continue;
      edges.push({ from: node.id, to: node.child[c].id, ...(active.includes(node.child[c].id) && active.includes(node.id) ? { tone: 'sage' } : {}) });
      go(node.child[c]);
    }
  };
  go(root);
  return { layout: 'tree', nodes, edges, active: active.slice(-1), done: active.slice(0, -1), found };
};
const bits = (v, top) => v.toString(2).padStart(top + 1, '0');

export default {
  slug: 'maximum-xor-with-an-element-from-an-array',
  topic: 'tries',
  title: 'Maximum Xor with an element from an array',
  summary: 'You get a list `nums` and questions of the form $(x, m)$. For each one, pick a number of the list that is at most $m$, so that its XOR with $x$ is as large as possible. Answer with this largest XOR, or with $-1$ if no number is at most $m$.',
  defaultInput: { nums: [5, 2, 4, 1], queries: [[3, 4], [6, 0], [2, 7]] },
  extraInputs: [{ nums: [3], queries: [[3, 3]] }, { nums: [6, 0], queries: [[1, 5], [1, 6]] }, { nums: [7], queries: [[2, 1]] }],
  makeInput() {
    const pool = Array.from({ length: 8 }, (_, i) => i).sort(() => Math.random() - 0.5);
    const limits = Array.from({ length: 8 }, (_, i) => i).sort(() => Math.random() - 0.5);
    return { nums: pool.slice(0, 3 + Math.floor(Math.random() * 2)), queries: limits.slice(0, 3).map((m) => [Math.floor(Math.random() * 8), m]) };
  },
  expected({ nums, queries }) {
    return queries.map(([x, m]) => Math.max(-1, ...nums.filter((v) => v <= m).map((v) => v ^ x)));
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 1000; ++t) {',
    '    int limit = t % 2 ? 20 : 1000000000;',
    '    vector<int> a(1 + rand() % 10);',
    '    for (int& v : a) v = rand() % limit;',
    '    vector<vector<int>> q(1 + rand() % 10);',
    '    for (auto& one : q) one = {rand() % limit, rand() % limit};',
    '    vector<int> want;',
    '    for (auto& one : q) {',
    '      int best = -1;',
    '      for (int v : a) if (v <= one[1]) best = max(best, v ^ one[0]);',
    '      want.push_back(best);',
    '    }',
    '    if (answerAll(a, q) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Each question has its own limit. Must you build a new tree for each one? Not if you answer them in a clever order.',
    uses: [
      { title: 'Answering in another order', detail: 'If all questions are known in advance, you may sort them. Each answer still goes back to its own place.' },
      { title: 'Growing step by step', detail: 'With rising limits, things are only added and never taken away. That keeps the work small.' }
    ]
  },
  story: {
    title: 'Opening the door bit by bit',
    text: 'People with numbers wait in front of a building, sorted by size. Each visitor comes with a limit: "I want to meet only people up to number $m$." If the visitors come in any order, you have to send people in and out again and again. So you ask the visitors to line up as well, the smallest limit first. Then for each visitor you just let a few more people in, and nobody has to leave. Inside, the visitor looks for the partner who is most different, as you know it. The answers you write onto their tickets, so the order gets right again.'
  },
  guessFirst: {
    question: 'The limits of three questions are $9$, $2$ and $5$. In which order do you answer?',
    choices: ['$2, 5, 9$', '$9, 5, 2$', '$9, 2, 5$'],
    correctIndex: 0,
    explanation: 'With rising limits you only ever add numbers to the tree.'
  },
  onlyOneNote: 'If the questions came one by one and had to be answered at once, you could store in each node the smallest number below it. Then you go only to children whose smallest number is at most $m$.',
  approaches: [
    {
      id: 'sorted-questions',
      name: 'Sort the questions by their limit',
      wasteful: null,
      idea: 'Go through the questions with rising limits. Before each one, put in all numbers up to its limit. Then find the largest XOR in the trie.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <vector>',
        'using namespace std;',
        '',
        'struct Node {',
        '    Node* child[2] = {};',
        '};',
        '',
        'void put(Node* node, int v) {',
        '    for (int i = 30; i >= 0; i--) {',
        '        int bit = (v >> i) & 1;',
        '        if (!node->child[bit]) node->child[bit] = new Node();',
        '        node = node->child[bit];',
        '    }',
        '}',
        '',
        'int largest(Node* node, int x) {',
        '    int value = 0;',
        '    for (int i = 30; i >= 0; i--) {',
        '        int want = 1 - ((x >> i) & 1);',
        '        if (node->child[want]) {',
        '            value = value | (1 << i);',
        '            node = node->child[want];',
        '        } else {',
        '            node = node->child[1 - want];',
        '        }',
        '    }',
        '    return value;',
        '}',
        '',
        'vector<int> answerAll(vector<int> nums, vector<vector<int>> queries) {',
        '    sort(nums.begin(), nums.end());',
        '    vector<pair<int, int>> order;   // limit, number of the question',
        '    for (int q = 0; q < (int)queries.size(); q++) order.push_back({queries[q][1], q});',
        '    sort(order.begin(), order.end());',
        '    vector<int> answers(queries.size());',
        '    Node* root = new Node();',
        '    int k = 0;',
        '    for (auto [m, q] : order) {',
        '        while (k < (int)nums.size() && nums[k] <= m) {',
        '            put(root, nums[k]);',
        '            k++;',
        '        }',
        '        answers[q] = k == 0 ? -1 : largest(root, queries[q][0]);',
        '    }',
        '    return answers;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What must be in the trie when you answer $(x, m)$?',
          answer: 'Exactly the numbers that are at most $m$.',
          choices: [
            { text: 'All numbers up to $m$, and no others', why: 'Then you can search as if there were no limit.', right: true },
            { text: 'All numbers', why: 'The walk might end at a number that is too large.' },
            { text: 'Only $x$', why: '$x$ is what you search with.' }
          ],
          code: ['for each question: have all numbers up to m in the trie, then find the largest XOR'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'In which order do you answer?',
          answer: 'By the limit, the smallest one first.',
          choices: [
            { text: 'With rising limits', why: 'Then the trie only grows.', right: true },
            { text: 'In the order they are given', why: 'Then numbers would have to go out again.' },
            { text: 'By $x$', why: '$x$ says nothing about what must be in the trie.' }
          ],
          code: ['sort the questions by m', 'for each question (x, m):', '  put in the numbers up to m that are still missing', '  find the largest XOR with x'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you find the numbers that are still missing?',
          answer: 'If `nums` is sorted, go on from where you stopped, as long as they are at most $m$.',
          choices: [
            { text: 'Sort `nums`, and move a pointer on', why: 'Each number is put in once.', right: true },
            { text: 'Go through all numbers each time', why: 'That costs $n$ steps for each question.' },
            { text: 'Search for $m$ in the trie', why: '$m$ need not be in the list.' }
          ],
          code: ['sort nums, and the questions by m', 'for each question (x, m):', '  while the next number is at most m: put it in', '  answer = largest XOR of x with a number in the trie'],
          added: [0, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'The questions were sorted. What must you still know about each one?',
          answer: 'At which place it stood, so that its answer gets there.',
          choices: [
            { text: 'Its old place', why: 'The answers must have the order of the questions.', right: true },
            { text: 'Its neighbour', why: 'Each question stands on its own.' },
            { text: 'Nothing more', why: 'Then the answers would be in the wrong order.' }
          ],
          code: [plan[0], plan[1], plan[2], plan[3], plan[4], plan[5], '    answer of this query = largest XOR of x with a number in the trie', plan[10]],
          added: [0, 1, 2, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does the while loop stop?',
          answer: 'At the first number above $m$, or when all are in.',
          choices: [
            { text: 'At a number above $m$, or at the end of the list', why: 'All later numbers are larger still.', right: true },
            { text: 'After one number', why: 'Several numbers can lie between two limits.' },
            { text: 'Only at the end of the list', why: 'Then numbers above the limit would get in.' }
          ],
          code: [plan[0], plan[1], plan[2], plan[3], plan[4], plan[5], '    answer of this query = largest XOR of x with a number in the trie', plan[10]],
          added: [4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What if all numbers are larger than $m$?',
          answer: 'The trie is still empty, and the answer is $-1$.',
          choices: [
            { text: 'The answer is $-1$', why: 'Without this check the walk would run into nothing.', right: true },
            { text: 'The answer is $0$', why: '$0$ is a real XOR, of two equal numbers.' },
            { text: 'Take the smallest number', why: 'It is above the limit.' }
          ],
          code: plan,
          added: [6, 7, 8, 9]
        }
      ],
      generateSteps({ nums, queries }) {
        const steps = [];
        const list = [...nums].sort((a, b) => a - b);
        const order = queries.map(([, m], q) => [m, q]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
        const top = Math.max(1, Math.max(...nums, ...queries.map(([x]) => x)).toString(2).length - 1);
        let made = 0;
        const fresh = (c) => ({ id: `n${made++}`, c, child: [] });
        const root = fresh('•');
        const items = list.map((val, id) => ({ id, val }));
        const answers = queries.map(() => '·');
        let k = 0;
        const push = (q, active, o) => steps.push({ items, sorted: items.slice(0, k).map((x) => x.id), pointers: k < list.length ? { k } : {}, graph: picture(root, active, o.hit ?? []), trays: [tray('questions', queries.map(([x, m]) => `(${x}, ${m})`), q === null ? [] : [q]), tray('answers', [...answers], q === null ? [] : [q])], ...o, hit: undefined });
        push(null, [root.id], { say: `Sort the numbers. Answer the questions with rising limits: ${order.map(([, q]) => `(${queries[q].join(', ')})`).join(', ')}.`, pseudoLine: [1, 2], cppLine: [31, 33, 34, 36, 37] });
        let asks = 0;
        order.forEach(([m, q], turn) => {
          const x = queries[q][0];
          const more = list.filter((v, i) => i >= k && v <= m);
          const vars = { x, m };
          const o = { vars, say: `Question (${x}, ${m}): only numbers up to ${m} may be in the tree.`, pseudoLine: [3, 4], cppLine: [38, 39] };
          if (asks < 3) {
            asks++;
            const name = (a) => (a.length ? a.join(', ') : 'none');
            const rest = list.slice(k);
            const pool = [[name(rest), 'Only those up to the limit.'], [name(rest.slice(0, 1)), 'Take all up to the limit, and none above it.'], ['none', `Look at the numbers up to ${m}.`], [name([...more, m + 1]), `${m + 1} is above the limit.`], [name(list.slice(0, k)), 'These are in the tree already.'], [`only ${m + 1}`, `${m + 1} is above the limit.`], [`only ${m + 2}`, `${m + 2} is above the limit.`]];
            o.ask = ask('Which numbers are put into the tree now?', [name(more), more.length ? `These are at most ${m} and not in the tree yet.` : k === list.length ? 'All numbers are in the tree already.' : `The next number, ${list[k]}, is above ${m}.`, true], ...pool);
          }
          push(q, [root.id], o);
          for (const v of more) {
            let node = root;
            const path = [root.id];
            for (let i = top; i >= 0; i--) { const b = (v >> i) & 1; node.child[b] = node.child[b] ?? fresh(b); node = node.child[b]; path.push(node.id); }
            node.num = v;
            k++;
            push(q, path, { vars, say: `${v} is at most ${m}. Put it in as ${bits(v, top)}.`, pseudoLine: [4, 5], cppLine: [39, 40, 41] });
          }
          if (k === 0) {
            answers[q] = -1;
            push(q, [root.id], { vars, say: 'The tree is empty. The answer is -1.', pseudoLine: [6, 7], cppLine: 43 });
            return;
          }
          let node = root;
          let value = 0;
          const path = [root.id];
          const turns = [];
          for (let i = top; i >= 0; i--) {
            const want = 1 - ((x >> i) & 1);
            const b = node.child[want] ? want : 1 - want;
            if (b === want) value |= 1 << i;
            node = node.child[b];
            path.push(node.id);
            turns.push(b === want ? `${b} (wins ${1 << i})` : `${b} (wins nothing)`);
          }
          push(q, path, { vars: { ...vars, value }, say: `${x} is ${bits(x, top)}. Take the opposite bit where it is there: ${turns.join(', ')}.`, pseudoLine: [8, 9], cppLine: [43, 17, 18, 19, 20, 21, 22] });
          answers[q] = value;
          push(q, path, { hit: [node.id], vars: { ...vars, value }, say: `The best partner is ${node.num}: ${x} XOR ${node.num} = ${value}. Write it to the place of this question.`, pseudoLine: 9, cppLine: [43, 27] });
        });
        push(null, [], { say: `All questions are answered: ${answers.join(', ')}.`, pseudoLine: 10, cppLine: 45, result: [...answers] });
        return steps;
      }
    }
  ],
  slips: [
    'Giving the answers in the sorted order instead of the order of the questions.',
    'Forgetting the empty tree. Then the walk goes to a child that is not there.',
    'Comparing $m$ with the XOR. The limit is for the number from the list.'
  ],
  quiz: [
    {
      q: 'How often is each number put into the trie?',
      choices: [
        { text: 'At most once', why: 'The pointer only moves forward.', right: true },
        { text: 'Once for each question', why: 'It stays in the tree for all later questions.' },
        { text: 'As often as it is the best partner', why: 'Putting in and searching are two things.' }
      ]
    },
    {
      q: 'What would go wrong with falling limits?',
      choices: [
        { text: 'Numbers would have to be taken out of the trie', why: 'After a large limit, too many numbers would be in it.', right: true },
        { text: 'The bits would be in the wrong order', why: 'The order of the bits does not depend on the questions.' },
        { text: 'Only the first answer would be right', why: 'If you took numbers out, it would work, only with more effort.' }
      ]
    },
    {
      q: 'Two questions have the same limit. Does it matter which one comes first?',
      choices: [
        { text: 'It does not', why: 'Both need the same tree.', right: true },
        { text: 'The one with the larger $x$ must come first', why: '$x$ does not change the tree.' },
        { text: 'Both must be answered at the same time', why: 'A search leaves the tree as it is.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log n + q \\log q + (n + q) \\cdot 31)$',
    timeExplain: 'Sorting $n$ numbers and $q$ questions, then one walk of $31$ steps for each of them.',
    space: '$O(n \\cdot 31 + q)$',
    spaceExplain: 'The trie, and the order of the questions.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/maximum-xor-with-an-element-from-an-array',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/tries/maximum-xor-queries-trie'
  }
};
