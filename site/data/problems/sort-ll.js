// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure sortList(head):',
  '  if head is null or head.next is null:',
  '    return head',
  '  slow = head, fast = head.next',
  '  while fast is not null and fast.next is not null:',
  '    slow = slow.next, fast = fast.next.next',
  '  right = slow.next, slow.next = null',
  '  a = sortList(head)',
  '  b = sortList(right)',
  '  return merge(a, b)'
];

export default {
  slug: 'sort-ll',
  topic: 'linked-list',
  title: 'Sort LL',
  summary: 'Sort a linked list in increasing order. Only arrows are changed, and it shall take about $n \\log n$ steps.',
  defaultInput: { head: [6, 2, 9, 4] },
  extraInputs: [{ head: [5] }, { head: [] }, { head: [8, 3] }, { head: [4, 7, 1] }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    return { head: pool.slice(0, 3 + Math.floor(Math.random() * 3)) };
  },
  expected({ head }) {
    return [...head].sort((x, y) => x - y);
  },
  cppTest: [
    '#include <vector>',
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    vector<int> v(rand() % 12), got;',
    '    for (int& x : v) x = rand() % 9;',
    '    ListNode* head = nullptr;',
    '    for (int x : v) { ListNode* q = new ListNode(x); q->next = head; head = q; }',
    '    for (ListNode* q = sortList(head); q; q = q->next) got.push_back(q->val);',
    '    sort(v.begin(), v.end());',
    '    if (got != v) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Many ways of sorting jump about in an array. In a list you cannot jump, but you can cut and join.',
    uses: [
      { title: 'Sorting without extra room', detail: 'Merging lists needs no second array, for the nodes are hung over.' },
      { title: 'Data that comes in blocks', detail: 'Large files are sorted in parts too, and the parts are merged.' }
    ]
  },
  story: {
    title: 'Cut, sort, join',
    text: 'Cut the list in the middle. Give each half to a helper who sorts it in the same way, by cutting again. In the end the pieces have one node, and one node is sorted. On the way back, two sorted pieces are joined again and again by comparing their heads. You know both parts already: finding the middle, and merging two sorted lists.'
  },
  guessFirst: {
    question: 'The list has $8$ nodes. How often must you halve until each piece has one node?',
    choices: ['$3$ times', '$4$ times', '$7$ times'],
    correctIndex: 0,
    explanation: '$8$, then $4$, then $2$, then $1$.'
  },
  onlyOneNote: 'You can also copy the values into an array, sort it and write them back. That is just as fast, but takes room for all values.',
  approaches: [
    {
      id: 'merge-sort',
      name: 'Merge sort',
      wasteful: null,
      idea: 'Cut the list in the middle, sort both halves with the same procedure, and merge them.',
      hasCallStack: true,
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
        '}',
        '',
        'ListNode* sortList(ListNode* head) {',
        '    if (head == nullptr || head->next == nullptr) {',
        '        return head;',
        '    }',
        '    ListNode* slow = head;',
        '    ListNode* fast = head->next;',
        '    while (fast != nullptr && fast->next != nullptr) {',
        '        slow = slow->next;',
        '        fast = fast->next->next;',
        '    }',
        '    ListNode* right = slow->next;',
        '    slow->next = nullptr;',
        '    ListNode* a = sortList(head);',
        '    ListNode* b = sortList(right);',
        '    return merge(a, b);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which two things do you already know that make sorting easy?',
          answer: 'Cutting a list in the middle, and merging two sorted lists.',
          choices: [
            { text: 'Halving and merging', why: 'What is left, sorting the halves, is the same task again, only smaller.', right: true },
            { text: 'Turning around and counting', why: 'Neither of them brings order.' },
            { text: 'Jumping to a node by its number', why: 'A list cannot do that quickly.' }
          ],
          code: ['cut in the middle, sort both halves, merge them'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Who sorts the halves?',
          answer: 'The same procedure, called for each half.',
          choices: [
            { text: 'Two calls of the same procedure', why: 'Each call has a shorter list.', right: true },
            { text: 'A loop over all nodes', why: 'Loops appear only in halving and merging.' },
            { text: 'Another way of sorting', why: 'It is not needed.' }
          ],
          code: ['procedure sortList(head):', '  cut the list in the middle', '  a = sortList(first half)', '  b = sortList(second half)', '  return both, merged'],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you really cut the list?',
          answer: 'Save the second half, then set the arrow before it to `null`.',
          choices: [
            { text: '`right = slow.next`, then `slow.next = null`', why: 'First save, then cut.', right: true },
            { text: '`slow.next = null`, then `right = slow.next`', why: 'Then `right` would be `null` and the half lost.' },
            { text: 'Nothing needs to be cut', why: 'Then the first half would still contain the second.' }
          ],
          code: [plan[0], '  slow = last node of the first half', plan[6], plan[7], plan[8], plan[9]],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What must a call keep while the halves are sorted?',
          answer: 'The start of the second half, and later the first sorted half.',
          choices: [
            { text: '`right` and then `a`', why: 'Without them the pieces could not be found again.', right: true },
            { text: 'The sorted values', why: 'They stay in the nodes.' },
            { text: 'The length', why: 'The fingers find the middle without it.' }
          ],
          code: [plan[0], plan[3], '  walk until fast is at the end', ...plan.slice(6)],
          added: [1, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why does `fast` start one node ahead?',
          answer: 'So that `slow` ends on the last node of the first half.',
          choices: [
            { text: 'So a list with two nodes is cut into one and one', why: 'With both at the head, `slow` would end on node $2$, and nothing would be cut off.', right: true },
            { text: 'To save a step', why: 'It is about where `slow` ends.' },
            { text: 'Because the head is sorted already', why: 'The head is not yet at its place.' }
          ],
          code: [plan[0], ...plan.slice(3)],
          added: [2, 3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'When does a call not cut?',
          answer: 'With no node or one node. Such a list is sorted.',
          choices: [
            { text: 'With at most one node', why: 'There is nothing to sort.', right: true },
            { text: 'With at most two nodes', why: 'Two nodes can be in the wrong order.' },
            { text: 'When the list is sorted already', why: 'Nobody tests that.' }
          ],
          code: plan,
          added: [1, 2]
        }
      ],
      generateSteps({ head }) {
        const steps = [];
        const n = head.length;
        const line = [...head]; // the nodes from left to right
        const cut = new Set(); // places after which there is no arrow
        const stack = [];
        let asks = 0;
        const push = (lo, hi, o, pointers = {}) => steps.push({
          items: [],
          graph: { layout: 'list', nodes: line.map((val) => ({ id: `v${val}`, val })), edges: line.slice(1).flatMap((to, i) => (cut.has(i) ? [] : [{ from: `v${line[i]}`, to: `v${to}` }])), pointers, active: line.slice(lo, hi).map((v) => `v${v}`) },
          callStack: [...stack], vars: {}, ...o
        });
        const sort = (lo, hi) => {
          const part = line.slice(lo, hi);
          stack.push(`sortList(${part.join(', ') || 'null'})`);
          if (hi - lo < 2) {
            if (n < 2) push(lo, hi, { say: part.length ? 'There is only one node.' : 'There are no nodes.', pseudoLine: 1, cppLine: 26, ask: ask('What has to be done?', ['Nothing', 'With fewer than two nodes there is no wrong order.', true], ['Cut it in the middle', 'There is no second half.'], ['Merge it with itself', 'It would appear twice.']) });
            push(lo, hi, { say: part.length ? `${part[0]} alone is sorted.` : 'The list is empty, and so it is sorted.', pseudoLine: [1, 2], cppLine: [26, 27] });
            stack.pop();
            return;
          }
          const mid = lo + Math.ceil((hi - lo) / 2);
          const o = { say: `Sort ${part.join(', ')}. slow ends on ${line[mid - 1]}.`, pseudoLine: [3, 4, 5], cppLine: [29, 30, 31, 32, 33] };
          if (asks < 2) {
            asks++;
            o.ask = ask(`The piece is ${part.join(', ')}, and slow has ended on ${line[mid - 1]}. Which piece does the second call get?`, [line.slice(mid, hi).join(', '), 'It is all that comes after slow.', true], [line.slice(mid - 1, hi).join(', '), `${line[mid - 1]} still belongs to the first half.`], part.length > 2 ? [part.join(', '), 'Then the list would never get shorter.'] : [`${line[lo]}`, 'That is the first half.']);
          }
          push(lo, hi, o, { slow: `v${line[mid - 1]}` });
          cut.add(mid - 1);
          push(lo, hi, { say: `Cut behind ${line[mid - 1]}: ${line.slice(lo, mid).join(', ')} and ${line.slice(mid, hi).join(', ')}.`, pseudoLine: 6, cppLine: [35, 36] }, { head: `v${line[lo]}`, right: `v${line[mid]}` });
          push(lo, mid, { say: 'Sort the first half.', pseudoLine: 7, cppLine: 37 });
          sort(lo, mid);
          push(mid, hi, { say: `The first half is sorted: ${line.slice(lo, mid).join(', ')}. Now the second half.`, pseudoLine: 8, cppLine: 38 });
          sort(mid, hi);
          const [a, b] = [line.slice(lo, mid), line.slice(mid, hi)];
          const m = { say: `Both halves are sorted: ${a.join(', ')} and ${b.join(', ')}. Merge them.`, pseudoLine: 9, cppLine: 39 };
          const merged = [...part].sort((x, y) => x - y);
          if (lo === 0 && hi === n) {
            const small = Math.min(a[0], b[0]);
            const big = Math.max(a[0], b[0]);
            const end = merged.at(-1);
            m.ask = ask(`Merge ${a.join(', ')} and ${b.join(', ')}. Which node comes first?`, [`${small}`, 'It is the smaller head.', true], [`${big}`, `The other head, ${small}, is smaller.`], end !== big ? [`${end}`, 'It stands at the end of its half.'] : ['None is first, they come in pairs', 'One node is hung on at a time.']);
          }
          push(lo, hi, m, { a: `v${a[0]}`, b: `v${b[0]}` });
          line.splice(lo, hi - lo, ...merged);
          cut.delete(mid - 1);
          push(lo, hi, { say: `Merged: ${merged.join(', ')}.`, pseudoLine: 9, cppLine: 39 });
          stack.pop();
        };
        sort(0, n);
        steps.at(-1).result = [...line];
        return steps;
      }
    }
  ],
  slips: [
    'Not cutting the first half off. The calls then never get a shorter list.',
    'Starting both fingers at the head. A list with two nodes is then never cut.',
    'Forgetting to use what the calls return. The head of a half can change by sorting.'
  ],
  quiz: [
    {
      q: 'Why is it about $n \\log n$ steps?',
      choices: [
        { text: 'There are about $\\log n$ levels, and each merges $n$ nodes in all', why: 'Halving gives few levels.', right: true },
        { text: 'Each node is compared with all others', why: 'That would be about $n^2$.' },
        { text: 'There are $n$ levels with $\\log n$ nodes', why: 'It is the other way round.' }
      ]
    },
    {
      q: 'What takes extra room here?',
      choices: [
        { text: 'The open calls', why: 'At most about $\\log n$ of them are open at once.', right: true },
        { text: 'A second list', why: 'The nodes are hung over.' },
        { text: 'An array for merging', why: 'That is needed for arrays, not for lists.' }
      ]
    },
    {
      q: 'Why is sorting by swapping distant places not a good fit for lists?',
      choices: [
        { text: 'You cannot jump to a place', why: 'Each jump would be a walk.', right: true },
        { text: 'Values cannot be compared', why: 'They can, as in arrays.' },
        { text: 'Lists are always short', why: 'They can be very long.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log n)$',
    timeExplain: 'About $\\log n$ levels of halving, and on each one all $n$ nodes are walked and merged.',
    space: '$O(\\log n)$',
    spaceExplain: 'The open calls.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/sort-ll',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/sort-a-linked-list-using-merge-sort'
  }
};
