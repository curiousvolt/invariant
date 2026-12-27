// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

// Two lists that may run together: a on top, b below, the shared part between them on the right.
const draw = (a, b, shared, pointers, more = {}) => {
  const step = 100 / Math.max(1, Math.max(a.length, b.length) + shared.length - 1);
  const from = Math.max(a.length, b.length);
  const row = (vals, name, y, start) => vals.map((val, i) => ({ id: `${name}${i}`, val, x: Math.round((start + i) * step), y }));
  const link = (name, n) => Array.from({ length: Math.max(0, n - 1) }, (_, i) => ({ from: `${name}${i}`, to: `${name}${i + 1}` }));
  const join = (name, n) => (n && shared.length ? [{ from: `${name}${n - 1}`, to: 's0' }] : []);
  return {
    layout: 'free', directed: true,
    nodes: [...row(a, 'a', 0, from - a.length), ...row(b, 'b', shared.length ? 60 : 45, from - b.length), ...row(shared, 's', 30, from)],
    edges: [...link('a', a.length), ...link('b', b.length), ...link('s', shared.length), ...join('a', a.length), ...join('b', b.length)],
    pointers, active: Object.values(pointers).filter(Boolean), ...more
  };
};

const slow = [
  'procedure meeting(a, b):',
  '  seen = empty set',
  '  while a is not null:',
  '    add a to seen',
  '    a = a.next',
  '  while b is not null:',
  '    if b is in seen:',
  '      return b',
  '    b = b.next',
  '  return null'
];

const fast = [
  'procedure meeting(a, b):',
  '  p = a, q = b',
  '  while p != q:',
  '    if p is null: p = b',
  '    else: p = p.next',
  '    if q is null: q = a',
  '    else: q = q.next',
  '  return p'
];

export default {
  slug: 'find-the-intersection-point-of-y-ll',
  topic: 'linked-list',
  title: 'Find the Intersection Point of Y LL',
  summary: 'Two linked lists may run together at some node and share all nodes from there on, like the letter Y. Return the first shared node, or `null` if there is none. In this lesson the lists are given as their own parts and the shared part, and the result shows the list from the meeting node on.',
  defaultInput: { a: [4, 1], b: [5, 6, 2], shared: [8, 7] },
  extraInputs: [{ a: [3], b: [9], shared: [] }, { a: [1, 2], b: [3, 4], shared: [5] }, { a: [2, 6], b: [1], shared: [] }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const take = (n) => pool.splice(0, n);
    return { a: take(1 + Math.floor(Math.random() * 2)), b: take(1 + Math.floor(Math.random() * 3)), shared: take(Math.random() < 0.25 ? 0 : 1 + Math.floor(Math.random() * 2)) };
  },
  expected({ shared }) {
    return [...shared];
  },
  cppTest: [
    '#include <vector>',
    'int main() {',
    '  for (int x = 0; x < 6; ++x) for (int y = 0; y < 6; ++y) for (int s = 0; s < 5; ++s) {',
    '    ListNode* tail = nullptr;',
    '    for (int i = 0; i < s; ++i) { ListNode* q = new ListNode(1); q->next = tail; tail = q; }',
    '    ListNode *a = tail, *b = tail;',
    '    for (int i = 0; i < x; ++i) { ListNode* q = new ListNode(1); q->next = a; a = q; }',
    '    for (int i = 0; i < y; ++i) { ListNode* q = new ListNode(1); q->next = b; b = q; }',
    '    if (meeting(a, b) != tail) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Two roads run into one. Two cars start at the same time and drive equally fast, but one road is longer. How do they meet at the crossing?',
    uses: [
      { title: 'Shared history', detail: 'Two versions of a document have the same past. Where did they part?' },
      { title: 'Evening out a head start', detail: 'If both walk the same total distance, they arrive together.' }
    ]
  },
  story: {
    title: 'Swap roads at the end',
    text: 'Two hikers start on the two arms of the Y. Whoever reaches the end jumps to the start of the other arm and goes on. What has each walked at the crossing in the second round? The first: arm A, the shared part, arm B. The second: arm B, the shared part, arm A. That is the same distance! So they step onto the crossing at the same moment. If the roads never meet, both stand at the end, at `null`, at the same moment.'
  },
  guessFirst: {
    question: 'Two nodes in the two lists hold the value $8$. Are they the meeting point?',
    choices: ['They are', 'Not necessarily', 'Never'],
    correctIndex: 1,
    explanation: 'Equal values are not enough. It must be one and the same node.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'remember-nodes',
      name: 'Remember all nodes of one list',
      wasteful: null,
      idea: 'Put every node of the first list into a set. The first node of the second list that is in the set is the meeting point.',
      hasCallStack: false,
      pseudo: slow,
      cpp: [
        '#include <unordered_set>',
        'using namespace std;',
        '',
        'struct ListNode {',
        '    int val;',
        '    ListNode* next;',
        '    ListNode(int v) : val(v), next(nullptr) {}',
        '};',
        '',
        'ListNode* meeting(ListNode* a, ListNode* b) {',
        '    unordered_set<ListNode*> seen;',
        '    while (a != nullptr) {',
        '        seen.insert(a);',
        '        a = a->next;',
        '    }',
        '    while (b != nullptr) {',
        '        if (seen.count(b)) {',
        '            return b;',
        '        }',
        '        b = b->next;',
        '    }',
        '    return nullptr;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is the meeting point?',
          answer: 'The first node that belongs to both lists.',
          choices: [
            { text: 'The first node that is in both lists', why: 'From there on, they are one list.', right: true },
            { text: 'The first equal value', why: 'Different nodes can hold the same value.' },
            { text: 'The last node', why: 'It is shared too, but it is not the first one.' }
          ],
          code: ['find the first node of b that is also in a'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Walk through a, then walk through b.',
          choices: [
            { text: 'Collect the nodes of a, then look up those of b', why: 'Each list is walked once.', right: true },
            { text: 'For each node of a, walk through all of b', why: 'It works, but takes $n \\cdot m$ steps.' },
            { text: 'Walk through both and compare values', why: 'Values do not settle it.' }
          ],
          code: ['for each node of a: remember it', 'for each node of b: is it remembered?'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A node of b is in the set. What now?',
          answer: 'Return it. It is the first shared one.',
          choices: [
            { text: 'Return it at once', why: 'All nodes before it were not shared.', right: true },
            { text: 'Go on to the last shared one', why: 'The first is wanted.' },
            { text: 'Remove it from the set', why: 'The search is over.' }
          ],
          code: ['for each node of a: add it to seen', 'for each node of b: if it is in seen, return it'],
          added: [0, 1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What goes into the set?',
          answer: 'The nodes themselves, not their values.',
          choices: [
            { text: 'The nodes', why: 'A node is known by its place in memory.', right: true },
            { text: 'The values', why: 'Then two different nodes with equal values would be mixed up.' },
            { text: 'The place numbers', why: 'The arms may have different lengths.' }
          ],
          code: [...slow.slice(0, 5), '  while b is not null:', '    b is in seen: return it, otherwise step on', slow[9]],
          added: [1, 3]
        },
        {
          label: '5. The decision (condition)',
          question: 'What is tested for each node of b?',
          answer: 'Whether this very node was seen in a.',
          choices: [
            { text: 'Is this node in the set?', why: 'A look-up takes about one step.', right: true },
            { text: 'Is its value in the set?', why: 'The set holds nodes.' },
            { text: 'Is its next node `null`?', why: 'That only shows the end.' }
          ],
          code: slow,
          added: [6, 7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The lists share nothing. What is returned?',
          answer: '`null`, after all nodes of b were looked up.',
          choices: [
            { text: '`null`', why: 'All nodes of b were missing in the set.', right: true },
            { text: 'The last node of b', why: 'It belongs to b alone.' },
            { text: 'The head of a', why: 'It is not in b.' }
          ],
          code: slow,
          added: [9]
        }
      ],
      generateSteps({ a, b, shared }) {
        const steps = [];
        const A = [...a.map((v, i) => [`a${i}`, v]), ...shared.map((v, i) => [`s${i}`, v])];
        const B = [...b.map((v, i) => [`b${i}`, v]), ...shared.map((v, i) => [`s${i}`, v])];
        const seen = [];
        let asks = 0;
        const push = (pointers, o) => steps.push({ items: [], graph: draw(a, b, shared, pointers, { done: seen.map(([id]) => id) }), trays: [{ label: 'seen (nodes of a)', items: seen.map(([id, val]) => ({ id, val })), active: [] }], vars: {}, ...o });
        push({ a: A[0][0], b: B[0][0] }, { say: 'The set is empty.', pseudoLine: 1, cppLine: 10 });
        for (const node of A) {
          seen.push(node);
          push({ a: node[0] }, { say: `Remember the node with ${node[1]}.`, pseudoLine: [2, 3, 4], cppLine: [11, 12, 13] });
        }
        for (const [id, val] of B) {
          const hit = id[0] === 's';
          const o = { say: `Look up the node with ${val}.`, pseudoLine: [5, 6], cppLine: [15, 16] };
          if (asks < 3 && (asks < 1 || hit)) {
            asks++;
            o.ask = ask(`The node of b with ${val} ${hit ? 'is' : 'is not'} in the set. What now?`, ['Return it', hit ? 'It is the first shared node.' : 'It belongs to b alone.', hit], ['Step on', hit ? 'The first shared node is found.' : 'The lists may meet later.', !hit], ['Return null', hit ? 'A shared node was found.' : 'There are more nodes to look up, or the walk has to end first.']);
          }
          push({ b: id }, o);
          if (hit) {
            push({ b: id }, { say: `The lists meet at the node with ${val}.`, pseudoLine: 7, cppLine: 17, result: [...shared] });
            return steps;
          }
          push({ b: id }, { say: 'It was not seen in a. Step on.', pseudoLine: 8, cppLine: 19 });
        }
        push({}, { say: 'The end of b is reached. The lists never meet.', pseudoLine: 9, cppLine: 21, result: [] });
        return steps;
      }
    },
    {
      id: 'swap-roads',
      name: 'Swap roads at the end',
      wasteful: 'Every node of the first list is stored.',
      idea: 'Let two fingers walk both lists one after the other, one beginning with a and one with b. Both walk the same distance, so they arrive at the meeting point together.',
      hasCallStack: false,
      pseudo: fast,
      cpp: [
        'using namespace std;',
        '',
        'struct ListNode {',
        '    int val;',
        '    ListNode* next;',
        '    ListNode(int v) : val(v), next(nullptr) {}',
        '};',
        '',
        'ListNode* meeting(ListNode* a, ListNode* b) {',
        '    ListNode* p = a;',
        '    ListNode* q = b;',
        '    while (p != q) {',
        '        p = p == nullptr ? b : p->next;',
        '        q = q == nullptr ? a : q->next;',
        '    }',
        '    return p;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Why do two fingers not simply meet when both start at the heads?',
          answer: 'One arm may be longer than the other.',
          choices: [
            { text: 'The arms have different lengths', why: 'So one finger is at the crossing earlier.', right: true },
            { text: 'One finger is faster', why: 'Both take one step at a time.' },
            { text: 'The values differ', why: 'Values play no role.' }
          ],
          code: ['make both fingers walk the same distance to the crossing'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Both fingers move, until they are at the same place.',
          choices: [
            { text: 'Both take one move, until they meet', why: 'They meet at the crossing or at `null`.', right: true },
            { text: 'First one walks, then the other', why: 'Then they could not meet.' },
            { text: 'Both walk exactly once through their list', why: 'Then the longer arm still makes a difference.' }
          ],
          code: ['p at the head of a, q at the head of b', 'until they meet: move both'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A finger has reached `null`. Where does it go?',
          answer: 'To the head of the other list.',
          choices: [
            { text: 'To the head of the other list', why: 'So in the end each has walked both arms.', right: true },
            { text: 'Back to its own head', why: 'Then the difference would stay.' },
            { text: 'It waits there', why: 'The other one would walk past the crossing.' }
          ],
          code: ['p at the head of a, q at the head of b', 'until they meet:', '  p: next node, or from the end to the head of b', '  q: next node, or from the end to the head of a'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'Two fingers, and the two heads to jump to.',
          choices: [
            { text: '`p`, `q` and both heads', why: 'Neither lengths nor a set are needed.', right: true },
            { text: 'The lengths of both lists', why: 'That is another good way, but here it is not needed.' },
            { text: 'All nodes seen', why: 'That is the way with the set.' }
          ],
          code: [fast[0], fast[1], '  until they meet:', '    move p, from the end to the head of b', '    move q, from the end to the head of a', fast[7]],
          added: [0, 1, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'What does the loop compare?',
          answer: 'The fingers themselves: do they stand on the same node?',
          choices: [
            { text: '`p` with `q`', why: 'The same node, not the same value.', right: true },
            { text: '`p.val` with `q.val`', why: 'Equal values can stand in different nodes.' },
            { text: '`p` with `null`', why: 'That only shows the end of a list.' }
          ],
          code: fast,
          added: [2, 3, 4, 5, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The lists never meet. Does the loop end?',
          answer: 'It does. After both lists, both fingers are `null` at the same time.',
          choices: [
            { text: 'It ends with `null`', why: 'Both have walked $n + m$ nodes by then.', right: true },
            { text: 'It runs for ever', why: '`null` equals `null`, and that ends the loop.' },
            { text: 'It ends at a wrong node', why: 'Without a shared node, they never stand on the same one.' }
          ],
          code: fast,
          added: [2, 7]
        }
      ],
      generateSteps({ a, b, shared }) {
        const steps = [];
        const val = {};
        a.forEach((v, i) => { val[`a${i}`] = v; });
        b.forEach((v, i) => { val[`b${i}`] = v; });
        shared.forEach((v, i) => { val[`s${i}`] = v; });
        const S = shared.map((_, i) => `s${i}`);
        const A = [...a.map((_, i) => `a${i}`), ...S];
        const B = [...b.map((_, i) => `b${i}`), ...S];
        const after = (id) => { const L = A.includes(id) ? A : B; return L[L.indexOf(id) + 1] ?? null; };
        const say = (id) => (id ? `on ${val[id]}` : 'at null');
        let [p, q, asks] = ['a0', 'b0', 0];
        const push = (o) => steps.push({ items: [], graph: draw(a, b, shared, { p, q }), vars: { p: p ? val[p] : 'null', q: q ? val[q] : 'null' }, ...o });
        push({ say: 'p starts on list a, q on list b.', pseudoLine: 1, cppLine: [9, 10] });
        while (p !== q) {
          if (asks < 2 && (!p || !q)) {
            asks++;
            const who = !p ? 'p' : 'q';
            push({ say: `${who} has reached the end.`, pseudoLine: !p ? [2, 3] : [2, 5], cppLine: !p ? [11, 12] : [11, 13], ask: ask(`${who} is null. Where does it go?`, [`To the head of list ${!p ? 'b' : 'a'}`, 'So both walk the same distance in all.', true], [`To the head of list ${!p ? 'a' : 'b'}`, 'It has walked that list already.'], ['It stays there', 'Then the other finger could pass the meeting point alone.']) });
          }
          const [pj, qj] = [!p, !q];
          p = p ? after(p) : 'b0';
          q = q ? after(q) : 'a0';
          push({ say: `p ${pj ? 'jumps to list b and' : ''} stands ${say(p)}, q ${qj ? 'jumps to list a and' : ''} stands ${say(q)}.`.replaceAll('  ', ' '), pseudoLine: [pj ? 3 : 4, qj ? 5 : 6], cppLine: [12, 13] });
        }
        if (!asks) push({ say: 'Both stand at the same place.', pseudoLine: 2, cppLine: 11, ask: ask('Why did they arrive together without swapping roads?', ['Both own parts have the same length', 'So both were equally far away.', true], ['One finger was faster', 'Both take one step at a time.'], ['By chance', 'It always happens with arms of equal length.']) });
        push({ say: p ? `They meet on the node with ${val[p]}.` : 'Both are null at the same time. The lists never meet.', pseudoLine: 7, cppLine: 15, result: [...shared] });
        return steps;
      }
    }
  ],
  slips: [
    'Comparing values instead of nodes.',
    'Sending a finger back to its own list instead of the other one.',
    'Jumping to the other head without giving `null` a turn. Then lists that never meet lead to an endless loop.'
  ],
  quiz: [
    {
      q: 'The own parts have $3$ and $5$ nodes, the shared part has $4$. How many nodes does each finger walk before the meeting point?',
      choices: [
        { text: '$12$', why: '$3 + 4 + 5$, or $5 + 4 + 3$.', right: true },
        { text: '$8$', why: 'The shared part is walked once in full, too.' },
        { text: '$5$', why: 'Then the other finger would already be further on.' }
      ]
    },
    {
      q: 'You know the lengths $n$ and $m$ of both lists. What is another way without a set?',
      choices: [
        { text: 'Give the finger on the longer list a head start of the difference', why: 'Then both have the same way left.', right: true },
        { text: 'Start both in the middle', why: 'The middles are not equally far from the meeting point.' },
        { text: 'Turn both lists around', why: 'Turning shared nodes around twice destroys the list.' }
      ]
    },
    {
      q: 'Can two lists meet and part again?',
      choices: [
        { text: 'They cannot', why: 'Each node has only one arrow, so there is one way on.', right: true },
        { text: 'They can', why: 'For that, a node would need two arrows.' },
        { text: 'Only if values repeat', why: 'Values do not change the arrows.' }
      ]
    }
  ],
  cost: {
    time: '$O(n + m)$',
    timeExplain: 'Each finger walks each list at most once.',
    space: '$O(1)$',
    spaceExplain: 'Two fingers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/find-the-intersection-point-of-y-ll',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/intersection-of-two-linked-lists'
  }
};
