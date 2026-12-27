// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure merge(a, b):',
  '  dummy = new node',
  '  last = dummy',
  '  while a is not null and b is not null:',
  '    if a.val <= b.val:',
  '      last.next = a, a = a.next',
  '    else:',
  '      last.next = b, b = b.next',
  '    last = last.next',
  '  last.next = the list that is left',
  '  return dummy.next'
];

export default {
  slug: 'merge-sorted-lists-',
  topic: 'linked-list',
  title: 'Merge Two Sorted Lists',
  summary: 'Join two sorted linked lists to one sorted list. No new nodes are made, only arrows change.',
  defaultInput: { a: [2, 5, 9], b: [3, 4, 11] },
  extraInputs: [{ a: [4], b: [] }, { a: [], b: [] }, { a: [6, 7], b: [1, 2] }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const take = (n) => pool.splice(0, n).sort((x, y) => x - y);
    return { a: take(1 + Math.floor(Math.random() * 3)), b: take(1 + Math.floor(Math.random() * 3)) };
  },
  expected({ a, b }) {
    return [...a, ...b].sort((x, y) => x - y);
  },
  cppTest: [
    '#include <vector>',
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    vector<int> v[2], all, got;',
    '    ListNode* h[2] = {nullptr, nullptr};',
    '    for (int s = 0; s < 2; ++s) {',
    '      int n = rand() % 6;',
    '      while (n--) v[s].push_back(rand() % 9);',
    '      sort(v[s].begin(), v[s].end());',
    '      for (int i = (int)v[s].size() - 1; i >= 0; --i) { ListNode* q = new ListNode(v[s][i]); q->next = h[s]; h[s] = q; all.push_back(v[s][i]); }',
    '    }',
    '    sort(all.begin(), all.end());',
    '    for (ListNode* q = merge(h[0], h[1]); q; q = q->next) got.push_back(q->val);',
    '    if (got != all) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Two sorted queues become one. You only ever need to look at the two people in front.',
    uses: [
      { title: 'Merging logs', detail: 'Two lists of events, each in order of time, become one.' },
      { title: 'The heart of merge sort', detail: 'Sorting a list by halves ends with this very step.' }
    ]
  },
  story: {
    title: 'The zipper',
    text: 'Two rows of people, each sorted by height, are to become one row. The smallest of all must stand in front of one of the rows. So compare the two at the front, and let the smaller one go. Then compare again. When one row is empty, the other one can follow as a whole, for it is sorted already.'
  },
  guessFirst: {
    question: 'Two sorted lists with $3$ nodes each. How many nodes must you compare to find the smallest of all?',
    choices: ['$2$', '$3$', '$6$'],
    correctIndex: 0,
    explanation: 'Only the two heads can be the smallest.'
  },
  onlyOneNote: 'You can also copy all values into an array, sort it and build a new list. That throws away what you know: both lists are sorted already.',
  approaches: [
    {
      id: 'smaller-head',
      name: 'Always take the smaller head',
      wasteful: null,
      idea: 'Compare the two heads and hang the smaller one on the end of the result. When one list is empty, hang on the rest of the other.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        'using namespace std;',
        '',
        'struct ListNode {',
        '    int val;',
        '    ListNode* next;',
        '    ListNode(int v) : val(v), next(nullptr) {}',
        '};',
        '',
        'ListNode* merge(ListNode* a, ListNode* b) {',
        '    ListNode dummy(0);',
        '    ListNode* last = &dummy;',
        '    while (a != nullptr && b != nullptr) {',
        '        if (a->val <= b->val) {',
        '            last->next = a;',
        '            a = a->next;',
        '        } else {',
        '            last->next = b;',
        '            b = b->next;',
        '        }',
        '        last = last->next;',
        '    }',
        '    last->next = a != nullptr ? a : b;',
        '    return dummy.next;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which node comes first in the result?',
          answer: 'The smaller of the two heads.',
          choices: [
            { text: 'The smaller head', why: 'All other nodes stand behind one of them and are not smaller.', right: true },
            { text: 'The head of a', why: 'The head of b may be smaller.' },
            { text: 'The head of the shorter list', why: 'The length says nothing about values.' }
          ],
          code: ['take the smaller head again and again'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Compare, hang on, step on. One node per round.',
          choices: [
            { text: 'One node is hung on per round', why: 'It goes on while both lists have nodes.', right: true },
            { text: 'One node of each list per round', why: 'Two nodes of the same list may follow each other.' },
            { text: 'First all of a, then all of b', why: 'Then the result would not be sorted.' }
          ],
          code: ['while both have nodes:', '  hang the smaller head on the result', 'hang on what is left'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The head of b was taken. Which finger moves?',
          answer: 'Only the one in b.',
          choices: [
            { text: 'The one in b', why: 'The head of a is still waiting.', right: true },
            { text: 'Both', why: 'Then the head of a would be skipped.' },
            { text: 'The one in a', why: 'Its node was not taken.' }
          ],
          code: ['while both have nodes:', '  a is smaller: hang on a, move a', '  otherwise: hang on b, move b', '  move last', 'hang on what is left'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'One finger in each list, the end of the result, and a dummy before its head.',
          choices: [
            { text: '`a`, `b`, `last` and `dummy`', why: 'The dummy saves a special case for the first node.', right: true },
            { text: 'All values in an array', why: 'The nodes themselves are hung over.' },
            { text: 'The lengths', why: '`null` shows where a list ends.' }
          ],
          code: [plan[0], plan[1], plan[2], '  while both have nodes:', '    hang on the smaller head and move its finger', ...plan.slice(8)],
          added: [0, 1, 2, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'Both heads are equal. Which one is taken?',
          answer: 'Either would do. Here it is the one from a.',
          choices: [
            { text: 'The one from a, because of `<=`', why: 'So equal nodes of a stay before those of b.', right: true },
            { text: 'Both at once', why: 'One node per round is simpler.' },
            { text: 'Neither, the loop ends', why: 'There are nodes left to hang on.' }
          ],
          code: plan,
          added: [3, 4, 5, 6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'One list is used up. What about the rest of the other?',
          answer: 'Hang it on with one arrow.',
          choices: [
            { text: 'One arrow is enough', why: 'The rest is chained and sorted already.', right: true },
            { text: 'Hang on node by node', why: 'It works, but it is not needed.' },
            { text: 'Drop it', why: 'Then nodes would be lost.' }
          ],
          code: plan,
          added: [9, 10]
        }
      ],
      generateSteps({ a, b }) {
        const steps = [];
        // place each node at its rank in the merged list, a on top and b below
        const ranked = [...a.map((v, i) => [v, 'a', i]), ...b.map((v, i) => [v, 'b', i])].sort((x, y) => x[0] - y[0] || (x[1] < y[1] ? -1 : x[1] > y[1] ? 1 : x[2] - y[2]));
        const total = ranked.length;
        const nodes = [{ id: 'd', val: 'dummy', x: 0, y: 30 }, ...ranked.map(([val, l, i], r) => ({ id: `${l}${i}`, val, x: Math.round((100 * (r + 1)) / Math.max(1, total)), y: l === 'a' ? 0 : 60 }))];
        const next = {};
        a.slice(1).forEach((_, i) => { next[`a${i}`] = `a${i + 1}`; });
        b.slice(1).forEach((_, i) => { next[`b${i}`] = `b${i + 1}`; });
        const taken = [];
        let [i, j, last, asks] = [0, 0, 'd', 0];
        const push = (o) => {
          const pointers = { ...(i < a.length ? { a: `a${i}` } : {}), ...(j < b.length ? { b: `b${j}` } : {}), last };
          steps.push({ items: [], graph: { layout: 'free', directed: true, nodes, edges: Object.entries(next).map(([from, to]) => ({ from, to, ...(from === 'd' || taken.includes(from) ? { tone: 'sage' } : {}) })), pointers, active: Object.entries(pointers).filter(([k]) => k !== 'last').map(([, v]) => v), done: [...taken] }, vars: {}, ...o });
        };
        push({ say: 'The result has only the dummy node. last points to it.', pseudoLine: [1, 2], cppLine: [9, 10] });
        while (i < a.length && j < b.length) {
          const [x, y] = [a[i], b[j]];
          const left = x <= y;
          const o = { say: `Compare ${x} and ${y}.`, pseudoLine: [3, 4], cppLine: [11, 12] };
          if (asks < 3) {
            asks++;
            o.ask = ask(`The heads are ${x} (list a) and ${y} (list b). What is hung on next?`, [`The node from a, ${x}`, left ? (x === y ? 'They are equal, and then a goes first.' : `${x} is smaller.`) : `${y} is smaller.`, left], [`The node from b, ${y}`, left ? (x === y ? 'They are equal, and then a goes first.' : `${x} is smaller.`) : `${y} is smaller.`, !left], ['Both, one after the other', 'The next node of the same list may come before the other head.']);
          }
          push(o);
          const id = left ? `a${i}` : `b${j}`;
          next[last] = id;
          taken.push(id);
          if (left) i++; else j++;
          last = id;
          push({ say: `Hang on ${left ? x : y} from list ${left ? 'a' : 'b'}.`, pseudoLine: left ? [5, 8] : [7, 8], cppLine: left ? [13, 14, 19] : [16, 17, 19] });
        }
        const rest = i < a.length ? a.slice(i).map((_, t) => `a${i + t}`) : b.slice(j).map((_, t) => `b${j + t}`);
        const who = i < a.length ? 'a' : 'b';
        const o = { say: rest.length ? `List ${who === 'a' ? 'b' : 'a'} is used up.` : 'Both lists are empty.', pseudoLine: 3, cppLine: 11 };
        if (asks < 4) o.ask = rest.length ? ask(`${rest.length} ${rest.length === 1 ? 'node is' : 'nodes are'} left in list ${who}. How many arrows are needed to hang ${rest.length === 1 ? 'it' : 'them'} on?`, ['1', 'The rest is chained already.', true], [`${rest.length + 1}`, 'One arrow to the first of them is enough.'], ['0', 'Then the rest would be missing in the result.']) : ask('What is the result?', ['An empty list', 'There is nothing to hang on.', true], ['The dummy node', 'It is only a helper.'], ['An error', 'null is hung on, and that is an empty list.']);
        push(o);
        if (rest.length) {
          next[last] = rest[0];
          taken.push(...rest);
        }
        push({ say: rest.length ? `Hang on the rest of list ${who}.` : 'Nothing is left to hang on.', pseudoLine: 9, cppLine: 21 });
        const result = ranked.map(([v]) => v);
        [i, j] = [a.length, b.length];
        push({ say: result.length ? `The result is ${result.join(', ')}.` : 'The result is an empty list.', pseudoLine: 10, cppLine: 22, result });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting the rest after the loop.',
    'Forgetting `last = last.next`. Then each node overwrites the one before.',
    'Moving both fingers in one round.'
  ],
  quiz: [
    {
      q: 'The lists have $n$ and $m$ nodes. How many comparisons are made at most?',
      choices: [
        { text: '$n + m - 1$', why: 'Each comparison hangs on one node, and the last node needs none.', right: true },
        { text: '$n \\cdot m$', why: 'Each node is hung on once and never looked at again.' },
        { text: 'The smaller of $n$ and $m$', why: 'If the values alternate, more are needed.' }
      ]
    },
    {
      q: 'All values of a are smaller than those of b. What happens?',
      choices: [
        { text: 'All of a is hung on, then b as one piece', why: 'After $n$ comparisons a is used up.', right: true },
        { text: 'The lists alternate', why: 'The smaller head always comes from a.' },
        { text: 'Each node of b is compared with all of a', why: 'Only the head of b is looked at.' }
      ]
    },
    {
      q: 'Why is `dummy.next` returned and not `dummy`?',
      choices: [
        { text: 'The dummy is a helper, not a node of the lists', why: 'The result begins behind it.', right: true },
        { text: 'The dummy is `null`', why: 'It is a real node with a made-up value.' },
        { text: 'It makes no difference', why: 'The result would begin with a wrong value.' }
      ]
    }
  ],
  cost: {
    time: '$O(n + m)$',
    timeExplain: 'Each round hangs on one node.',
    space: '$O(1)$',
    spaceExplain: 'The nodes are hung over, not copied.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/merge-sorted-lists-',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/merge-two-sorted-linked-lists'
  }
};
