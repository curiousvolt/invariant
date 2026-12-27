// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const slow = [
  'procedure sortList(head):',
  '  count = [0, 0, 0]',
  '  for each node in list:',
  '    count[node.val] = count[node.val] + 1',
  '  v = 0',
  '  for each node in list:',
  '    while count[v] == 0:',
  '      v = v + 1',
  '    node.val = v',
  '    count[v] = count[v] - 1',
  '  return head'
];

const fast = [
  'procedure sortList(head):',
  '  zero, one, two = three helper nodes',
  '  z = zero, o = one, t = two',
  '  while head is not null:',
  '    if head.val == 0:',
  '      z.next = head, z = head',
  '    else if head.val == 1:',
  '      o.next = head, o = head',
  '    else:',
  '      t.next = head, t = head',
  '    head = head.next',
  '  t.next = null',
  '  o.next = two.next',
  '  z.next = one.next',
  '  return zero.next'
];

export default {
  slug: "sort-a-ll-of-0's-1's-and-2's",
  topic: 'linked-list',
  title: "Sort a Linked List of 0's, 1's and 2's",
  summary: 'A linked list holds only the values $0$, $1$ and $2$. Sort it in rising order and return the head.',
  defaultInput: { head: [1, 0, 2, 0, 1] },
  extraInputs: [{ head: [] }, { head: [2] }, { head: [2, 2, 0] }, { head: [1, 1] }],
  makeInput() {
    return { head: Array.from({ length: 4 + Math.floor(Math.random() * 2) }, () => Math.floor(Math.random() * 3)) };
  },
  expected({ head }) {
    return [...head].sort();
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    '#include <vector>',
    'int main() {',
    '  for (int t = 0; t < 600; ++t) {',
    '    vector<int> a(rand() % 9), got;',
    '    for (int& v : a) v = rand() % 3;',
    '    ListNode* head = nullptr;',
    '    for (int i = (int)a.size() - 1; i >= 0; --i) { ListNode* q = new ListNode(a[i]); q->next = head; head = q; }',
    '    sort(a.begin(), a.end());',
    '    for (ListNode* q = sortList(head); q; q = q->next) got.push_back(q->val);',
    '    if (got != a) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'With only three kinds of values, you need no real sorting. Three piles are enough.',
    uses: [
      { title: 'Three states', detail: 'Tasks that are open, in progress or done, put together by state.' },
      { title: 'Sorting into bins', detail: 'When there are few kinds, put each into its bin and empty the bins in order.' }
    ]
  },
  story: {
    title: 'Three hooks on the wall',
    text: 'Three hooks hang on the wall, marked $0$, $1$ and $2$. Take the nodes one by one from the list and hang each on the chain of its hook. At the end, three chains hang there. Tie the second behind the first and the third behind the second. The hooks themselves are only helpers and do not belong to the list.'
  },
  guessFirst: {
    question: 'The list holds two $0$, one $1$ and three $2$. Do you need to know in which order they stood?',
    choices: ['You do', 'You do not', 'Only for the $1$'],
    correctIndex: 1,
    explanation: 'The sorted list is $0, 0, 1, 2, 2, 2$ in any case.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'count-and-write',
      name: 'Count, then write',
      wasteful: null,
      idea: 'Count how often each value appears. Then walk again and write the zeros, ones and twos in order.',
      hasCallStack: false,
      pseudo: slow,
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'struct ListNode {',
        '    int val;',
        '    ListNode* next;',
        '    ListNode(int v) : val(v), next(nullptr) {}',
        '};',
        '',
        'ListNode* sortList(ListNode* head) {',
        '    vector<int> count(3, 0);',
        '    ListNode* p = head;',
        '    while (p != nullptr) {',
        '        count[p->val]++;',
        '        p = p->next;',
        '    }',
        '    int v = 0;',
        '    p = head;',
        '    while (p != nullptr) {',
        '        while (count[v] == 0) {',
        '            v++;',
        '        }',
        '        p->val = v;',
        '        count[v]--;',
        '        p = p->next;',
        '    }',
        '    return head;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you need to know to write the sorted list?',
          answer: 'How many of each value there are.',
          choices: [
            { text: 'Three counts', why: 'Then the sorted list is fixed.', right: true },
            { text: 'The place of each value', why: 'The old places do not matter.' },
            { text: 'The largest value', why: 'It does not tell how many there are.' }
          ],
          code: ['count each value, then write them in order'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Two walks: count, then write.',
          choices: [
            { text: 'One walk to count, one to write', why: 'You must know all counts before writing.', right: true },
            { text: 'One walk for each pair of neighbours', why: 'That is sorting by swapping, and much slower.' },
            { text: 'Three walks to count', why: 'All three can be counted at once.' }
          ],
          code: ['for each node: count its value', 'for each node: write the next value'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Which value is written in the second walk?',
          answer: 'The smallest one that is not used up.',
          choices: [
            { text: 'The smallest with a count above $0$', why: 'Its count then goes down by one.', right: true },
            { text: 'The one with the largest count', why: 'The size of the value decides.' },
            { text: 'The value that stood there', why: 'Then nothing would change.' }
          ],
          code: ['for each node: count its value', 'v = 0', 'for each node:', '  move v on while its count is 0', '  write v, lower its count'],
          added: [1, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'Three counts and the value being written.',
          choices: [
            { text: '`count` and `v`', why: 'Both stay small, however long the list is.', right: true },
            { text: 'A sorted copy', why: 'The counts say the same with three numbers.' },
            { text: 'The nodes of each kind', why: 'That is the way with three chains.' }
          ],
          code: [slow[1].slice(2), slow[2].slice(2), slow[3].slice(2), slow[4].slice(2), slow[5].slice(2), '  move v on while its count is 0', slow[8].slice(2), slow[9].slice(2)],
          added: [0, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why is `while` used to move `v`, and not `if`?',
          answer: 'Two values in a row may be missing.',
          choices: [
            { text: 'The count of the next value may be $0$ too', why: 'In a list of only twos, `v` moves on twice.', right: true },
            { text: '`if` is slower', why: 'It would be wrong, not slow.' },
            { text: 'It makes no difference', why: 'With `if`, a $1$ would be written in a list of only twos.' }
          ],
          code: slow,
          added: [6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Can `v` become larger than $2$?',
          answer: 'It cannot. As long as nodes are left, some count is above $0$.',
          choices: [
            { text: 'It cannot', why: 'The counts add up to the number of nodes left.', right: true },
            { text: 'It can, at the last node', why: 'One value is left for it.' },
            { text: 'It can, in an empty list', why: 'There the second walk does not run.' }
          ],
          code: slow,
          added: [10]
        }
      ],
      generateSteps({ head }) {
        const steps = [];
        const vals = [...head];
        const n = head.length;
        const count = [0, 0, 0];
        let asks = 0;
        const push = (at, o) => steps.push({ items: [], graph: { layout: 'list', nodes: vals.map((val, i) => ({ id: `n${i}`, val })), edges: vals.slice(1).map((_, i) => ({ from: `n${i}`, to: `n${i + 1}` })), pointers: at >= 0 && at < n ? { p: `n${at}` } : {}, active: at >= 0 && at < n ? [`n${at}`] : [] }, trays: [{ label: 'count of 0, 1, 2', items: count.map((c, i) => ({ id: i, val: c })), active: [] }], vars: {}, ...o });
        push(-1, { say: 'All counts begin at 0.', pseudoLine: 1, cppLine: 10 });
        head.forEach((x, i) => {
          count[x]++;
          push(i, { say: `Count a ${x}.`, pseudoLine: [2, 3], cppLine: [12, 13, 14] });
        });
        let v = 0;
        head.forEach((_, i) => {
          const o = { say: `Second walk, node ${i + 1}. The counts left are ${count.join(', ')}.`, pseudoLine: [5, 6], cppLine: [18, 19] };
          const right = count.findIndex((c) => c > 0);
          if (asks < 3 && (i === 0 || !count[v])) {
            asks++;
            push(i, { ...o, ask: ask(`The counts of 0, 1 and 2 left are ${count.join(', ')}. Which value is written now?`, ...[0, 1, 2].map((x) => [`${x}`, x === right ? 'It is the smallest one left.' : count[x] ? `A ${right} is left, and it is smaller.` : 'None of them is left.', x === right])) });
          }
          const moved = right !== v;
          v = right;
          vals[i] = v;
          count[v]--;
          push(i, { say: `Write ${v} here.`, pseudoLine: moved ? [6, 7, 8, 9] : [8, 9], cppLine: moved ? [19, 20, 22, 23, 24] : [22, 23, 24] });
        });
        if (!n) push(-1, { say: 'There are no nodes.', pseudoLine: 5, cppLine: 18, ask: ask('What does the second walk write?', ['Nothing', 'There is no node to write into.', true], ['A 0', 'The count of 0 is 0.'], ['Three values', 'All counts are 0.']) });
        push(-1, { say: n ? `Sorted: ${vals.join(', ')}.` : 'The list stays empty.', pseudoLine: 10, cppLine: 26, result: [...vals] });
        return steps;
      }
    },
    {
      id: 'three-chains',
      name: 'Three chains',
      wasteful: 'The list is walked twice, and values are overwritten. If each node carried more data than its number, that data would end up in the wrong place.',
      idea: 'Hang each node on one of three chains, by its value. Then tie the three chains together.',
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
        'ListNode* sortList(ListNode* head) {',
        '    ListNode zero(0);',
        '    ListNode one(1);',
        '    ListNode two(2);',
        '    ListNode* z = &zero;',
        '    ListNode* o = &one;',
        '    ListNode* t = &two;',
        '    while (head != nullptr) {',
        '        if (head->val == 0) {',
        '            z->next = head;',
        '            z = head;',
        '        } else if (head->val == 1) {',
        '            o->next = head;',
        '            o = head;',
        '        } else {',
        '            t->next = head;',
        '            t = head;',
        '        }',
        '        head = head->next;',
        '    }',
        '    t->next = nullptr;',
        '    o->next = two.next;',
        '    z->next = one.next;',
        '    return zero.next;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What happens to each node?',
          answer: 'It is hung on the chain of its value.',
          choices: [
            { text: 'It goes to one of three chains', why: 'Each chain holds equal values, so it is sorted.', right: true },
            { text: 'Its value is changed', why: 'Here only arrows change.' },
            { text: 'It is copied', why: 'The old nodes are used again.' }
          ],
          code: ['deal the nodes out to three chains, then tie them together'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Take the next node and hang it on its chain.',
          choices: [
            { text: 'One move for each node', why: 'One walk is enough.', right: true },
            { text: 'One walk for each value', why: 'All three chains can grow in the same walk.' },
            { text: 'A search for the smallest node', why: 'With three chains, nothing has to be searched.' }
          ],
          code: ['for each node:', '  hang it on the chain of its value', 'tie the chains together'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How is a node hung on a chain?',
          answer: 'The last node of the chain points to it, and it becomes the last.',
          choices: [
            { text: '`tail.next = node`, `tail = node`', why: 'So the chain grows at its end.', right: true },
            { text: '`node.next = tail`', why: 'That would put it before the last node and lose the way on.' },
            { text: '`tail = node` only', why: 'Then nothing would lead to it.' }
          ],
          code: ['for each node:', '  value 0: hang it on z', '  value 1: hang it on o', '  value 2: hang it on t', 'tie the chains together'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What are the three helper nodes for?',
          answer: 'Each chain has something to hang its first node on.',
          choices: [
            { text: 'They hold the front of each chain', why: 'And an empty chain needs no special rule.', right: true },
            { text: 'They are part of the answer', why: 'The answer begins behind the first helper.' },
            { text: 'They count the nodes', why: 'Nothing is counted.' }
          ],
          code: [...fast.slice(0, 4), '    hang the node on the chain of its value', fast[10], '  tie the chains together', fast[14]],
          added: [1, 2, 3, 5, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'In which order are the chains tied?',
          answer: 'The ones to the twos first, then the zeros to the ones.',
          choices: [
            { text: 'From the back to the front', why: 'If there are no ones, `one.next` then already leads to the twos.', right: true },
            { text: 'From the front to the back', why: 'Without ones, the zeros would be tied to nothing.' },
            { text: 'The order does not matter', why: 'It does when a chain is empty.' }
          ],
          code: fast,
          added: [4, 5, 6, 7, 8, 9, 12, 13]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why is `t.next = null` needed?',
          answer: 'The last two may still lead to a node that was moved elsewhere.',
          choices: [
            { text: 'Otherwise the list could become a ring', why: 'The old arrow of the last $2$ is still there.', right: true },
            { text: 'It is only tidiness', why: 'In `2, 0`, the $2$ would still lead to the $0$, and the $0$ to the $2$.' },
            { text: 'To free the helper node', why: 'It has nothing to do with memory.' }
          ],
          code: fast,
          added: [11]
        }
      ],
      generateSteps({ head }) {
        const steps = [];
        const n = head.length;
        const chains = [[], [], []];
        let asks = 0;
        const push = (at, o) => steps.push({ items: [], graph: { layout: 'list', nodes: head.slice(at).map((val, i) => ({ id: `n${at + i}`, val })), edges: head.slice(at + 1).map((_, i) => ({ from: `n${at + i}`, to: `n${at + i + 1}` })), pointers: at < n ? { head: `n${at}` } : {}, active: at < n ? [`n${at}`] : [] }, trays: chains.map((c, v) => ({ label: `chain of ${v}`, items: c.map((i) => ({ id: i, val: head[i] })), active: [] })), vars: {}, ...o });
        push(0, { say: 'Three chains begin with a helper node each. All are empty.', pseudoLine: [1, 2], cppLine: [9, 10, 11, 12, 13, 14] });
        for (let i = 0; i < n; i++) {
          const v = head[i];
          chains[v].push(i);
          push(i + 1, { say: `The next node holds ${v}. Hang it on the chain of ${v}.`, pseudoLine: [[4, 5], [6, 7], [8, 9]][v].concat(10), cppLine: [[16, 17, 18], [19, 20, 21], [22, 23, 24]][v].concat(26) });
        }
        push(n, { say: 'All nodes are dealt out. The last node of the third chain gets the arrow null.', pseudoLine: 11, cppLine: 28 });
        const all = chains.flat();
        const mid = chains[1].length;
        const o = { say: `Tie the ${mid ? 'ones' : 'empty second chain'} to the ${chains[2].length ? 'twos' : 'empty third chain'}.`, pseudoLine: 12, cppLine: 29 };
        if (asks < 1) {
          asks++;
          o.ask = ask('Why are the ones tied to the twos before the zeros are tied to the ones?', ['There may be no ones', 'Then one.next must already lead to the twos.', true], ['There are always more ones', 'The numbers can be anything.'], ['It is a matter of taste', 'With an empty middle chain, the other order loses the twos.']);
        }
        push(n, o);
        push(n, { say: `Tie the zeros to what follows.`, pseudoLine: 13, cppLine: 30 });
        const result = all.map((i) => head[i]);
        steps.push({ items: [], graph: { layout: 'list', nodes: all.map((i) => ({ id: `n${i}`, val: head[i] })), edges: all.slice(1).map((t, i) => ({ from: `n${all[i]}`, to: `n${t}` })) }, trays: [], vars: {}, say: n ? `Sorted: ${result.join(', ')}.` : 'The list stays empty.', pseudoLine: 14, cppLine: 31, result });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting to end the last chain with `null`. The list can then become a ring.',
    'Tying the chains from the front, which goes wrong when there are no ones.',
    'Returning a helper node instead of the node behind it.'
  ],
  quiz: [
    {
      q: 'The list has no $1$. Where does `one.next` lead after `o.next = two.next`?',
      choices: [
        { text: 'To the first $2$', why: '`o` is still the helper node itself.', right: true },
        { text: 'To `null`', why: 'Only if there are no twos either.' },
        { text: 'To the first $0$', why: 'The zeros stand before it.' }
      ]
    },
    {
      q: 'Do equal nodes keep their order with three chains?',
      choices: [
        { text: 'They do', why: 'Each is hung on the end of its chain.', right: true },
        { text: 'They are turned around', why: 'That would happen if they were put in front.' },
        { text: 'It is left to chance', why: 'The walk goes from the head to the end.' }
      ]
    },
    {
      q: 'Values up to $1000$ are allowed. Is the idea still good?',
      choices: [
        { text: 'It works, but needs a thousand chains', why: 'For so many kinds, ordinary sorting is often better.', right: true },
        { text: 'It fails', why: 'Any number of chains can be tied together.' },
        { text: 'Nothing changes', why: 'Three chains are then not enough.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'One walk through the list.',
    space: '$O(1)$',
    spaceExplain: 'Three helper nodes and three arrows.'
  },
  links: {
    practice: "https://takeuforward.org/practice/dsa/sort-a-ll-of-0's-1's-and-2's",
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/sort-linked-list-0s-1s-2s-changing-links'
  }
};
