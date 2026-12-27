// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'merge-k-sorted-lists',
  topic: 'heaps',
  title: 'Merge K sorted Lists',
  summary: 'You get several linked lists, each sorted. Join them into one sorted list.',
  defaultInput: { lists: [[1, 4, 7], [2, 4], [3, 6, 9], [5]] },
  extraInputs: [{ lists: [[]] }, { lists: [[], [2]] }, { lists: [[1, 1], [1]] }],
  makeInput() {
    const k = 3 + Math.floor(Math.random() * 2);
    return { lists: Array.from({ length: k }, () => Array.from({ length: Math.floor(Math.random() * 4) }, () => 1 + Math.floor(Math.random() * 15)).sort((a, b) => a - b)) };
  },
  expected({ lists }) {
    return lists.flat().sort((a, b) => a - b);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <algorithm>',
    'int main() {',
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<ListNode*> lists;',
    '    vector<int> want;',
    '    for (int i = 0, k = rand() % 8; i < k; ++i) {',
    '      vector<int> a(rand() % 6);',
    '      for (int& x : a) { x = rand() % 30 - 10; want.push_back(x); }',
    '      sort(a.rbegin(), a.rend());',
    '      ListNode* head = nullptr;',
    '      for (int x : a) { ListNode* n = new ListNode(x); n->next = head; head = n; }',
    '      lists.push_back(head);',
    '    }',
    '    sort(want.begin(), want.end());',
    '    vector<int> got;',
    '    for (ListNode* p = mergeLists(lists); p; p = p->next) got.push_back(p->val);',
    '    if (got != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Many sorted queues, one door. Only the people at the front of each queue can be next.',
    uses: [
      { title: 'Sorting what does not fit into memory', detail: 'Large files are sorted in pieces. At the end the sorted pieces are joined just like this.' },
      { title: 'One timeline from many', detail: 'Messages from several chats, each in order of time, are shown as one stream.' }
    ]
  },
  story: {
    title: 'Only the fronts count',
    text: 'The smallest number of all must be at the front of some list, because each list is sorted. Everything behind the fronts has to wait. So out of a million numbers you only ever look at a handful: one for each list. When one leaves, the next of the same list steps forward.'
  },
  guessFirst: {
    question: 'There are $5$ sorted lists with $100$ numbers each. Among how many numbers must you look for the very first one?',
    choices: ['$5$', '$100$', '$500$'],
    correctIndex: 0,
    explanation: 'The smallest of all is the first number of one of the lists. There are $5$ first numbers.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'compare-fronts',
      name: 'Compare all fronts',
      wasteful: null,
      idea: 'Look at the first node of each list, take the smallest one, and move on in that list. Repeat until all lists are empty.',
      hasCallStack: false,
      pseudo: [
        'dummy = new node',
        'tail = dummy',
        'while true:',
        '  best = -1',
        '  for i from 0 to length of lists - 1:',
        '    if lists[i] != null and (best == -1 or lists[i].val < lists[best].val):',
        '      best = i',
        '  if best == -1:',
        '    break',
        '  tail.next = lists[best]',
        '  tail = tail.next',
        '  lists[best] = lists[best].next',
        'return dummy.next'
      ],
      cpp: [
        'struct ListNode {',
        '    int val;',
        '    ListNode* next;',
        '    ListNode(int v) : val(v), next(nullptr) {}',
        '};',
        '',
        '#include <vector>',
        'using namespace std;',
        '',
        'ListNode* mergeLists(vector<ListNode*> lists) {',
        '    ListNode dummy(0);',
        '    ListNode* tail = &dummy;',
        '    while (true) {',
        '        int best = -1;',
        '        for (int i = 0; i < (int)lists.size(); i++) {',
        '            if (lists[i] != nullptr && (best == -1 || lists[i]->val < lists[best]->val)) {',
        '                best = i;',
        '            }',
        '        }',
        '        if (best == -1) {',
        '            break;',
        '        }',
        '        tail->next = lists[best];',
        '        tail = tail->next;',
        '        lists[best] = lists[best]->next;',
        '    }',
        '    return dummy.next;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Where can the smallest number of all lists be?',
          answer: 'At the front of one of them.',
          choices: [
            { text: 'At the front of one of the lists', why: 'Behind the front, a smaller or equal one stands before it.', right: true },
            { text: 'Anywhere', why: 'Each list is sorted, so its smallest number comes first.' },
            { text: 'At the front of the shortest list', why: 'The length says nothing about the values.' }
          ],
          code: ['take the smallest front again and again'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Find the smallest front, take it, and step forward in its list.',
          choices: [
            { text: 'Find, take, step forward', why: 'One number joins the result in each round.', right: true },
            { text: 'Take one number from each list', why: 'The next two numbers may come from the same list.' },
            { text: 'Sort all fronts', why: 'Only the smallest is needed.' }
          ],
          code: ['while a list still has numbers:', '  find the smallest front', '  move it to the result'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The smallest front has been found. What happens to its list?',
          answer: 'It loses its first node. The next node is its new front.',
          choices: [
            { text: 'Its front moves on by one node', why: '`lists[best] = lists[best].next`.', right: true },
            { text: 'Nothing', why: 'Then the same number would be taken for ever.' },
            { text: 'It is removed', why: 'It may hold more numbers.' }
          ],
          code: ['while a list still has numbers:', '  find the smallest front', '  hang it on the end of the result', '  step forward in its list'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What helps when the first node is hung on the result, which is still empty?',
          answer: 'A dummy node before the result. Then there is always an end to hang something on.',
          choices: [
            { text: 'A dummy node in front', why: 'The first node needs no special case, and `dummy.next` is the result.', right: true },
            { text: 'A null pointer', why: 'You cannot hang anything on null.' },
            { text: 'A copy of the first list', why: 'Its numbers would then be in the result too early.' }
          ],
          code: ['dummy = new node', 'tail = dummy', 'while true:', '  find the smallest front', '  tail.next = lists[best]', '  tail = tail.next', '  lists[best] = lists[best].next'],
          added: [0, 1, 2, 4, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'How do you notice that everything is done?',
          answer: 'No list has a front any more, so `best` stays $-1$.',
          choices: [
            { text: '`best` is still $-1$ after the look around', why: 'Then all lists are empty.', right: true },
            { text: 'One list is empty', why: 'Others may still have numbers.' },
            { text: 'The result is longer than the first list', why: 'The lengths do not matter.' }
          ],
          code: ['dummy = new node', 'tail = dummy', 'while true:', '  best = -1', '  for i from 0 to length of lists - 1:', '    if lists[i] != null and (best == -1 or lists[i].val < lists[best].val):', '      best = i', '  if best == -1:', '    break', '  tail.next = lists[best]', '  tail = tail.next', '  lists[best] = lists[best].next', 'return dummy.next'],
          added: [3, 4, 5, 6, 7, 8, 12]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Some lists may be empty from the start. Is that a problem?',
          answer: 'It is not. A list without a front is passed over.',
          choices: [
            { text: 'They are passed over by `lists[i] != null`', why: 'They simply never win.', right: true },
            { text: 'They count as $0$', why: 'Then a number would appear that is in no list.' },
            { text: 'They must be removed first', why: 'The test in the loop is enough.' }
          ],
          code: ['dummy = new node', 'tail = dummy', 'while true:', '  best = -1', '  for i from 0 to length of lists - 1:', '    if lists[i] != null and (best == -1 or lists[i].val < lists[best].val):', '      best = i', '  if best == -1:', '    break', '  tail.next = lists[best]', '  tail = tail.next', '  lists[best] = lists[best].next', 'return dummy.next'],
          added: [5]
        }
      ],
      generateSteps({ lists }) {
        const steps = [];
        const at = lists.map(() => 0);
        const out = [];
        let asks = 0;
        const push = (hot, o) => steps.push({ items: out.map(([i, j]) => ({ id: `n${i}-${j}`, val: lists[i][j] })), trays: lists.map((l, i) => ({ label: `list ${i}`, items: l.map((val, j) => ({ id: `n${i}-${j}`, val })).slice(at[i]), active: i === hot ? [0] : [] })), vars: { taken: out.length }, ...o });
        push(-1, { say: `${lists.length} sorted ${lists.length === 1 ? 'list' : 'lists'}. The result on top is still empty.`, pseudoLine: [0, 1], cppLine: [10, 11] });
        for (;;) {
          const open = lists.map((_, i) => i).filter((i) => at[i] < lists[i].length);
          if (!open.length) break;
          const best = open.reduce((b, i) => (lists[i][at[i]] < lists[b][at[b]] ? i : b), open[0]);
          const v = lists[best][at[best]];
          if (asks < 2 && open.length > 1) {
            asks++;
            push(-1, {
              say: 'Look at the front of each list.', pseudoLine: [3, 4, 5, 6], cppLine: [13, 14, 15, 16],
              ask: ask(`The fronts are ${open.map((i) => lists[i][at[i]]).join(', ')}. Which number is next in the result?`, [`${v}`, 'It is the smallest front, and nothing behind the fronts can be smaller.', true], ...open.map((i) => [`${lists[i][at[i]]}`, `${v} is smaller.`]), [`${v - 1}`, 'This number is not at any front.'], [`${v + 1}`, `${v} is smaller.`], [`${v + 2}`, `${v} is smaller.`])
            });
          }
          push(best, { say: `The smallest front is ${v}, in list ${best}.`, pseudoLine: [3, 4, 5, 6], cppLine: [13, 14, 15, 16] });
          out.push([best, at[best]]);
          at[best]++;
          push(-1, { say: `Hang ${v} on the result and step forward in list ${best}.`, active: [out.length - 1], pseudoLine: [9, 10, 11], cppLine: [22, 23, 24] });
        }
        if (!asks) push(-1, { say: 'All lists are empty.', pseudoLine: [7, 8], cppLine: [19, 20], ask: ask('No list has a front. What does that mean?', ['Everything is joined', 'There is nothing left to take.', true], ['One list is missing', 'All of them have been used up.'], ['The result must be sorted', 'It has grown in the right order.']) });
        push(-1, { say: out.length ? 'All lists are used up. The result is sorted.' : 'There was nothing to join. The result is empty.', pseudoLine: 12, cppLine: 26, result: out.map(([i, j]) => lists[i][j]) });
        return steps;
      }
    },
    {
      id: 'heap',
      name: 'Keep the fronts in a heap',
      wasteful: 'All fronts are compared again in each round, although only one of them has changed.',
      idea: 'Put the fronts into a min-heap. Take out the smallest, hang it on the result, and put the next node of the same list into the heap.',
      hasCallStack: false,
      pseudo: [
        'heap = empty min-heap, ordered by val',
        'for each head in lists:',
        '  if head != null:',
        '    push head onto heap',
        'dummy = new node',
        'tail = dummy',
        'while heap is not empty:',
        '  pop the smallest node from heap',
        '  tail.next = node',
        '  tail = tail.next',
        '  if node.next != null:',
        '    push node.next onto heap',
        'return dummy.next'
      ],
      cpp: [
        'struct ListNode {',
        '    int val;',
        '    ListNode* next;',
        '    ListNode(int v) : val(v), next(nullptr) {}',
        '};',
        '',
        '#include <vector>',
        '#include <queue>',
        '#include <functional>',
        '#include <utility>',
        'using namespace std;',
        '',
        'ListNode* mergeLists(vector<ListNode*> lists) {',
        '    priority_queue<pair<int, ListNode*>, vector<pair<int, ListNode*>>, greater<pair<int, ListNode*>>> heap;',
        '    for (ListNode* head : lists) {',
        '        if (head != nullptr) {',
        '            heap.push({head->val, head});',
        '        }',
        '    }',
        '    ListNode dummy(0);',
        '    ListNode* tail = &dummy;',
        '    while (!heap.empty()) {',
        '        ListNode* node = heap.top().second;',
        '        heap.pop();',
        '        tail->next = node;',
        '        tail = node;',
        '        if (node->next != nullptr) {',
        '            heap.push({node->next->val, node->next});',
        '        }',
        '    }',
        '    return dummy.next;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'One front has been taken. How many fronts are new in the next round?',
          answer: 'Only one: the next node of the same list.',
          choices: [
            { text: 'One', why: 'The others are the same, so comparing them all again is wasted.', right: true },
            { text: 'All of them', why: 'The other lists have not moved.' },
            { text: 'None', why: 'The list that lost its front shows a new one.' }
          ],
          code: ['keep the fronts in a tool that always knows the smallest'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Take the smallest out of the heap, hang it on, and put its successor in.',
          choices: [
            { text: 'Smallest out, successor in', why: 'The heap always holds one node of each list that is not used up.', right: true },
            { text: 'Put all nodes in, then take all out', why: 'That works, but then the heap holds everything.' },
            { text: 'Take one node from each list', why: 'The order would be wrong.' }
          ],
          code: ['put the first node of each list into the heap', 'while the heap is not empty:', '  take the smallest and hang it on the result', '  put the next node of its list into the heap'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you find the next node of the right list?',
          answer: 'Through the node itself: it still points to its successor.',
          choices: [
            { text: 'With `node.next`', why: 'That is what a linked list gives you for free.', right: true },
            { text: 'By searching all lists for the value', why: 'The same value can be in several lists.' },
            { text: 'By counting the nodes taken', why: 'The arrow already leads there.' }
          ],
          code: ['put the first node of each list into the heap', 'while the heap is not empty:', '  take the smallest node and hang it on the result', '  push node.next onto the heap'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How many nodes does the heap hold at most?',
          answer: 'One for each list, so $k$.',
          choices: [
            { text: '$k$, the number of lists', why: 'Behind its front, a list has to wait.', right: true },
            { text: 'All nodes together', why: 'Most of them have not been put in yet.' },
            { text: 'Two', why: 'Every list that is not empty has its front in the heap.' }
          ],
          code: ['heap = empty min-heap, ordered by val', 'for each head in lists:', '  if head != null:', '    push head onto heap', 'dummy = new node', 'tail = dummy', 'while heap is not empty:', '  pop the smallest node from heap', '  tail.next = node', '  tail = tail.next', '  push node.next onto the heap'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'The node you took was the last of its list. What now?',
          answer: 'Nothing is put in. The heap gets smaller by one.',
          choices: [
            { text: 'Put nothing in', why: '`node.next` is null, and the list is used up.', right: true },
            { text: 'Put a null into the heap', why: 'It has no value to compare.' },
            { text: 'Stop', why: 'Other lists may still have nodes.' }
          ],
          code: ['heap = empty min-heap, ordered by val', 'for each head in lists:', '  if head != null:', '    push head onto heap', 'dummy = new node', 'tail = dummy', 'while heap is not empty:', '  pop the smallest node from heap', '  tail.next = node', '  tail = tail.next', '  if node.next != null:', '    push node.next onto heap', 'return dummy.next'],
          added: [10, 11, 12]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why does the finished list end properly?',
          answer: 'The last node taken has no successor, so its arrow already points to null.',
          choices: [
            { text: 'The last node of the result is the last node of its own list', why: 'Its `next` is null.', right: true },
            { text: 'The dummy closes it', why: 'The dummy stands at the front.' },
            { text: 'It has to be cut by hand', why: 'Not here, because a node with a successor is never the last one taken.' }
          ],
          code: ['heap = empty min-heap, ordered by val', 'for each head in lists:', '  if head != null:', '    push head onto heap', 'dummy = new node', 'tail = dummy', 'while heap is not empty:', '  pop the smallest node from heap', '  tail.next = node', '  tail = tail.next', '  if node.next != null:', '    push node.next onto heap', 'return dummy.next'],
          added: [12]
        }
      ],
      generateSteps({ lists }) {
        const steps = [];
        const at = lists.map((l) => (l.length ? 1 : 0));
        const out = [];
        let heap = lists.map((l, i) => [i, 0]).filter(([i]) => lists[i].length);
        let asks = 0;
        const val = ([i, j]) => lists[i][j];
        const tile = ([i, j]) => ({ id: `n${i}-${j}`, val: lists[i][j] });
        const order = () => (heap = heap.sort((a, b) => val(a) - val(b) || a[0] - b[0]));
        const push = (o) => steps.push({ items: out.map(tile), trays: [{ label: 'heap, smallest first', items: order().map(tile), active: heap.length ? [0] : [] }, ...lists.map((l, i) => ({ label: `list ${i}, still waiting`, items: l.map((_, j) => tile([i, j])).slice(at[i]), active: [] }))], vars: { 'in the heap': heap.length, taken: out.length }, ...o });
        push({ say: heap.length ? 'Put the first node of each list into the heap.' : 'All lists are empty, so the heap stays empty.', pseudoLine: [0, 1, 2, 3, 4, 5], cppLine: [13, 14, 15, 16, 19, 20] });
        while (heap.length) {
          order();
          const node = heap.shift();
          const [i, j] = node;
          out.push(node);
          push({ say: `The smallest is ${val(node)}, from list ${i}. Hang it on the result.`, active: [out.length - 1], pseudoLine: [6, 7, 8, 9], cppLine: [21, 22, 23, 24, 25] });
          const more = j + 1 < lists[i].length;
          if (asks < 3 && (asks < 2 || !more)) {
            asks++;
            const other = lists.findIndex((l, q) => q !== i && at[q] < l.length);
            push({
              say: `${val(node)} came from list ${i}.`, pseudoLine: [10, 11], cppLine: [26, 27],
              ask: ask(`${val(node)} from list ${i} has left the heap. What goes into the heap now?`,
                [more ? `${lists[i][j + 1]}, the next node of list ${i}` : 'Nothing', more ? 'It is the new front of that list.' : `List ${i} is used up.`, true],
                more ? ['Nothing', `List ${i} still has nodes, and its new front must take part.`] : [`${val(node)} again`, 'Each node is used once.'],
                other >= 0 ? [`${lists[other][at[other]]}, the next node of list ${other}`, `The front of list ${other} is still in the heap.`] : ['The dummy node', 'It only marks the start of the result.'])
            });
          }
          if (more) {
            heap.push([i, j + 1]);
            at[i]++;
            push({ say: `Put the next node of list ${i}, ${lists[i][j + 1]}, into the heap.`, pseudoLine: [10, 11], cppLine: [26, 27] });
          }
        }
        if (!asks) push({ say: 'The heap is empty.', pseudoLine: [6, 7, 8, 9], cppLine: [21, 22, 23, 24, 25], ask: ask('The heap is empty. What follows?', ['Everything is joined', 'Every list is used up.', true], ['One list is missing', 'Each list with nodes has its front in the heap.'], ['The heap must be filled again', 'There is nothing left to put in.']) });
        push({ say: out.length ? 'The heap is empty. All nodes hang on the result.' : 'There was nothing to join. The result is empty.', pseudoLine: 12, cppLine: 30, result: out.map(val) });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting to put the next node of the same list into the heap.',
    'Putting the empty start of a list into the heap.',
    'Joining the lists one after the other. The long result is then walked through again and again.'
  ],
  quiz: [
    {
      q: 'There are $1{,}000$ lists. How many nodes does the heap hold at most?',
      choices: [
        { text: '$1{,}000$', why: 'One front for each list.', right: true },
        { text: 'As many as there are nodes', why: 'Each list sends only one node at a time.' },
        { text: '$10$', why: 'That is about the number of levels of such a heap.' }
      ]
    },
    {
      q: 'The fronts are $4, 4$ and $6$. Which one is taken?',
      choices: [
        { text: 'Either $4$', why: 'The result is sorted in both cases.', right: true },
        { text: 'The $6$', why: 'Smaller numbers would then come after it.' },
        { text: 'Both at once', why: 'One node is taken per round.' }
      ]
    },
    {
      q: 'All lists but one are used up. What happens to the rest of the last list?',
      choices: [
        { text: 'Its nodes go through the heap one by one', why: 'The heap holds a single node each time.', right: true },
        { text: 'They are lost', why: 'Each node taken puts its successor in.' },
        { text: 'They must be sorted', why: 'They are sorted already.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log k)$',
    timeExplain: 'Each of the $n$ nodes goes into the heap and out once, and the heap has at most $k$ entries. Comparing all fronts takes $n \\times k$ steps.',
    space: '$O(k)$',
    spaceExplain: 'The fronts in the heap. The nodes themselves are reused.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/merge-k-sorted-lists',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/merge-k-sorted-linked-lists'
  }
};
