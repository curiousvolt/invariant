export default {
  slug: 'reverse-a-ll',
  topic: 'linked-list',
  title: 'Reverse a LL',
  summary: 'Reverse a singly linked list so that the tail becomes the new head and every next link points backward.',
  defaultInput: [10, 20, 30, 40, 50],
  makeInput() {
    const n = 4 + Math.floor(Math.random() * 3);
    return Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 49));
  },
  expected(input) {
    return [...input].reverse();
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    '#include <vector>',
    'using namespace std;',
    'int main() {',
    '  auto build = [](const vector<int>& vals) {',
    '    ListNode* head = nullptr;',
    '    ListNode* tail = nullptr;',
    '    for (int v : vals) {',
    '      ListNode* node = new ListNode(v);',
    '      if (!head) { head = tail = node; }',
    '      else { tail->next = node; tail = node; }',
    '    }',
    '    return head;',
    '  };',
    '  auto toVec = [](ListNode* head) {',
    '    vector<int> out;',
    '    while (head != nullptr) {',
    '      out.push_back(head->val);',
    '      head = head->next;',
    '    }',
    '    return out;',
    '  };',
    '  auto freeList = [](ListNode* head) {',
    '    while (head != nullptr) {',
    '      ListNode* nxt = head->next;',
    '      delete head;',
    '      head = nxt;',
    '    }',
    '  };',
    '  vector<vector<int>> fixed = {{}, {7}, {1, 2}, {10, 20, 30, 40, 50}, {5, 5, 5}};',
    '  for (const auto& a : fixed) {',
    '    ListNode* head = build(a);',
    '    ListNode* rev = reverseList(head);',
    '    vector<int> got = toVec(rev);',
    '    vector<int> want(a.rbegin(), a.rend());',
    '    freeList(rev);',
    '    if (got != want) return 1;',
    '  }',
    '  for (int t = 0; t < 150; ++t) {',
    '    int n = rand() % 20;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = rand() % 100 - 20;',
    '    ListNode* head = build(a);',
    '    ListNode* rev = reverseList(head);',
    '    vector<int> got = toVec(rev);',
    '    vector<int> want(a.rbegin(), a.rend());',
    '    freeList(rev);',
    '    if (got != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Singly linked lists only point forward, so reversing one teaches how to rewire links safely without losing the rest of the chain.',
    uses: [
      {
        title: 'In-place list operations',
        detail: 'Checking if a linked list is a palindrome, adding numbers stored least-significant-first, and reversing chunks of size $k$ all reuse this exact pointer flip.'
      },
      {
        title: 'Zero-allocation reversal',
        detail: 'In low-memory systems where each node already holds a payload, flipping the `next` links reverses the whole sequence without allocating a single extra node.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'A singly linked list is like a chain of train cars where each car only knows the car directly behind it. If you unhook a car to turn its coupling around without first holding onto the next car, the rest of the train drifts away. Keeping one extra pointer (`next`) acts as that spare hand so every link can be turned around in a single walk.'
  },
  guessFirst: {
    question: 'To reverse a singly linked list of $n$ nodes in place (rewiring links without creating new nodes), how many node pointers do you need to keep track of inside the loop?',
    choices: [
      '$3$ pointers (`prev`, `curr`, `next`)',
      '$n$ pointers, one for every node',
      '$1$ pointer (`curr` alone is enough)'
    ],
    correctIndex: 0,
    explanation: 'You need `curr` for the node you are flipping, `prev` for the node it should now point to, and `next` to save the rest of the list before overwriting `curr.next`. With just those $3$ pointers, any length $n$ reverses in $O(1)$ extra space.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'stack',
      name: 'Stack (copy values)',
      wasteful: null,
      idea: 'Walk the list once to push every value onto a stack, then walk it again and overwrite each node with the value popped from the top.',
      hasCallStack: false,
      pseudo: [
        'stack = []',
        'curr = head',
        'while curr != null:',
        '  push curr.val onto stack',
        '  curr = curr.next',
        'curr = head',
        'while curr != null:',
        '  curr.val = pop from stack',
        '  curr = curr.next',
        'return head'
      ],
      cpp: [
        '#include <stack>',
        'using namespace std;',
        '',
        'struct ListNode {',
        '    int val;',
        '    ListNode* next;',
        '    ListNode(int v) : val(v), next(nullptr) {}',
        '};',
        '',
        'ListNode* reverseList(ListNode* head) {',
        '    stack<int> st;',
        '    ListNode* curr = head;',
        '    while (curr != nullptr) {',
        '        st.push(curr->val);',
        '        curr = curr->next;',
        '    }',
        '    curr = head;',
        '    while (curr != nullptr) {',
        '        curr->val = st.top();',
        '        st.pop();',
        '        curr = curr->next;',
        '    }',
        '    return head;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What data structure naturally gives values back in reverse order?',
          answer: 'A stack (last in, first out): push every node value as you walk the list, then pop them back into the nodes on a second walk.',
          code: [
            'push all node values onto a stack, then pop them back into the list'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (two walks)',
          question: 'How many passes over the linked list does this method take?',
          answer: 'Two passes from `head` to the end: the first collects values into the stack, and the second writes them back.',
          code: [
            'walk from head to the end:',
            '  save each node value on the stack',
            'walk from head to the end again:',
            '  replace each node value from the stack'
          ],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Inside each loop step, what do we do with `curr`?',
          answer: 'In pass 1 we push `curr.val` and move `curr = curr.next`. In pass 2 we overwrite `curr.val` with the popped value and advance `curr = curr.next`.',
          code: [
            'walk from head to the end:',
            '  push curr.val onto stack',
            '  curr = curr.next',
            'walk from head to the end again:',
            '  curr.val = pop from stack',
            '  curr = curr.next'
          ],
          added: [1, 2, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do we need to initialize before each walk?',
          answer: 'An empty `stack` to hold the values, and a cursor `curr` reset to `head` at the start of both passes.',
          code: [
            'stack = []',
            'curr = head',
            'walk until the end:',
            '  push curr.val onto stack',
            '  curr = curr.next',
            'curr = head',
            'walk until the end:',
            '  curr.val = pop from stack',
            '  curr = curr.next'
          ],
          added: [0, 1, 5]
        },
        {
          label: '5. The decision (loop condition)',
          question: 'How do we know when `curr` has reached the end of the linked list?',
          answer: 'Keep looping while `curr != null`; once `curr` becomes `null`, we have stepped past the tail.',
          code: [
            'stack = []',
            'curr = head',
            'while curr != null:',
            '  push curr.val onto stack',
            '  curr = curr.next',
            'curr = head',
            'while curr != null:',
            '  curr.val = pop from stack',
            '  curr = curr.next'
          ],
          added: [2, 6]
        },
        {
          label: '6. The edges (empty list & return)',
          question: 'What happens if `head` is `null`, and what should the function return?',
          answer: 'If `head` is `null`, both loops skip cleanly and `return head` gives back `null`. Otherwise `head` still points to the first node, now holding the reversed values.',
          code: [
            'stack = []',
            'curr = head',
            'while curr != null:',
            '  push curr.val onto stack',
            '  curr = curr.next',
            'curr = head',
            'while curr != null:',
            '  curr.val = pop from stack',
            '  curr = curr.next',
            'return head'
          ],
          added: [9]
        }
      ],
      generateSteps(input) {
        const vals = [...input];
        const n = vals.length;
        const steps = [];
        const ids = vals.map((_, i) => `n${i}`);
        const stack = [];

        // Build a `layout: 'list'` graph with stable node ids (`n0`, `n1`, ...) and forward edges.
        const makeGraph = ({ curr = null, active = [], done = [], found = [] } = {}) => ({
          layout: 'list',
          nodes: vals.map((v, i) => ({
            id: ids[i],
            val: v,
            tag: i === 0 ? 'head' : ''
          })),
          edges: ids.slice(0, -1).map((id, i) => ({ from: id, to: ids[i + 1] })),
          directed: true,
          pointers: curr ? { curr } : {},
          active,
          done,
          found
        });

        const stackTray = (activeIdx = []) => [
          {
            label: 'Stack (top on right)',
            items: stack.map((it) => ({ ...it })),
            active: activeIdx
          }
        ];

        steps.push({
          items: [],
          graph: makeGraph({ curr: n > 0 ? ids[0] : null }),
          trays: stackTray(),
          say: `Start pass 1 with an empty stack and curr at ${n > 0 ? `head (${vals[0]})` : 'null'}.`,
          vars: { curr: n > 0 ? vals[0] : 'null', stackSize: 0 },
          pseudoLine: [0, 1],
          cppLine: [10, 11]
        });

        for (let i = 0; i < n; i++) {
          stack.push({ id: `s${i}`, val: vals[i] });
          steps.push({
            items: [],
            graph: makeGraph({ curr: ids[i], active: [ids[i]] }),
            trays: stackTray([stack.length - 1]),
            say: `Pass 1: push ${vals[i]} onto the stack, then move curr to ${i + 1 < n ? vals[i + 1] : 'null'}.`,
            vars: { curr: vals[i], stackSize: stack.length },
            pseudoLine: [3, 4],
            cppLine: [13, 14]
          });
        }

        steps.push({
          items: [],
          graph: makeGraph({ curr: n > 0 ? ids[0] : null }),
          trays: stackTray(),
          say: 'Pass 1 finished. Reset curr to head and overwrite each node by popping from the stack.',
          vars: { curr: n > 0 ? vals[0] : 'null', stackSize: stack.length },
          pseudoLine: 5,
          cppLine: 16
        });

        const doneIds = [];
        for (let i = 0; i < n; i++) {
          const popped = stack.pop();
          vals[i] = popped.val;
          doneIds.push(ids[i]);
          steps.push({
            items: [],
            graph: makeGraph({ curr: ids[i], active: [ids[i]], done: [...doneIds] }),
            trays: stackTray(),
            say: `Pass 2: pop ${popped.val} from the stack into node ${i}, then advance curr.`,
            vars: { curr: vals[i], popped: popped.val, stackSize: stack.length },
            pseudoLine: [7, 8],
            cppLine: [18, 19, 20]
          });
        }

        steps.push({
          items: [],
          graph: makeGraph({ found: n > 0 ? [ids[0]] : [], done: [...ids] }),
          trays: stackTray(),
          say: `Done! The list values are now reversed: [${vals.join(', ')}].`,
          vars: { head: n > 0 ? vals[0] : 'null' },
          pseudoLine: 9,
          cppLine: 22,
          result: [...vals]
        });

        return steps;
      }
    },
    {
      id: 'iterative',
      name: 'Three pointers (in place)',
      wasteful: 'Copying every value into a stack uses $O(n)$ extra memory and walks the list twice when we can flip the `next` arrows directly in one pass.',
      idea: 'Walk down the list with `prev`, `curr`, and `next`. At each node, save `curr.next` in `next`, point `curr.next` backward to `prev`, and slide `prev` and `curr` one step right.',
      hasCallStack: false,
      pseudo: [
        'prev = null',
        'curr = head',
        'while curr != null:',
        '  next = curr.next',
        '  curr.next = prev',
        '  prev = curr',
        '  curr = next',
        'return prev'
      ],
      cpp: [
        'struct ListNode {',
        '    int val;',
        '    ListNode* next;',
        '    ListNode(int v) : val(v), next(nullptr) {}',
        '};',
        '',
        'ListNode* reverseList(ListNode* head) {',
        '    ListNode* prev = nullptr;',
        '    ListNode* curr = head;',
        '    while (curr != nullptr) {',
        '        ListNode* next = curr->next;',
        '        curr->next = prev;',
        '        prev = curr;',
        '        curr = next;',
        '    }',
        '    return prev;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can we reverse a linked list without copying its values anywhere else?',
          answer: 'Walk along the list one node at a time and flip each node\'s `next` arrow so it points to the node behind it instead of the node ahead.',
          code: [
            'walk through the list and flip each node\'s next arrow to point backward'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (single walk)',
          question: 'How many times do we visit each node?',
          answer: 'Once — a single loop steps through every node from the old head to the old tail.',
          code: [
            'while there is a current node:',
            '  flip its next arrow backward and step forward'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Why can we not immediately do `curr.next = prev` and then `curr = curr.next`?',
          answer: 'Overwriting `curr.next` erases the link to the rest of the list! Save `next = curr.next` first, then flip `curr.next = prev`, then slide `prev` and `curr` forward.',
          code: [
            'while there is a current node:',
            '  next = curr.next',
            '  curr.next = prev',
            '  prev = curr',
            '  curr = next'
          ],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What should `prev` and `curr` start as before the first flip?',
          answer: 'Start `curr = head` and `prev = null`, because the old head will become the new tail and must point to `null`.',
          code: [
            'prev = null',
            'curr = head',
            'while there is a current node:',
            '  next = curr.next',
            '  curr.next = prev',
            '  prev = curr',
            '  curr = next'
          ],
          added: [0, 1]
        },
        {
          label: '5. The decision (when to stop)',
          question: 'When has every arrow in the list been reversed?',
          answer: 'Keep looping while `curr != null`. The moment `curr` falls off the end to `null`, `prev` is standing on the last node we flipped.',
          code: [
            'prev = null',
            'curr = head',
            'while curr != null:',
            '  next = curr.next',
            '  curr.next = prev',
            '  prev = curr',
            '  curr = next'
          ],
          added: [2]
        },
        {
          label: '6. The edges (empty list & new head)',
          question: 'Which pointer holds the new head after the loop ends, and what if the input list is empty?',
          answer: 'Return `prev`. On an empty list the loop never runs and `prev` is `null`; on a non-empty list `prev` points to the old tail, which is now the new head.',
          code: [
            'prev = null',
            'curr = head',
            'while curr != null:',
            '  next = curr.next',
            '  curr.next = prev',
            '  prev = curr',
            '  curr = next',
            'return prev'
          ],
          added: [7]
        }
      ],
      generateSteps(input) {
        const vals = [...input];
        const n = vals.length;
        const steps = [];
        const ids = vals.map((_, i) => `n${i}`);

        // `nextOf[i]` tracks the index of the node that `ids[i].next` currently points to (or -1 for null).
        const nextOf = vals.map((_, i) => (i + 1 < n ? i + 1 : -1));
        const reversed = new Set();

        // Build a `layout: 'list'` graph with stable node ids; edges follow `nextOf` so arrows turn around in place.
        const makeGraph = ({ prev = -1, curr = -1, next = -1, active = [], done = [], found = [], headIdx = 0, flippedEdge = -1 } = {}) => {
          const edges = [];
          for (let i = 0; i < n; i++) {
            const to = nextOf[i];
            if (to !== -1) {
              const tone = i === flippedEdge ? 'clay' : reversed.has(i) ? 'sage' : '';
              edges.push({ from: ids[i], to: ids[to], tone });
            }
          }
          const pointers = {};
          if (prev >= 0) pointers.prev = ids[prev];
          if (curr >= 0) pointers.curr = ids[curr];
          if (next >= 0) pointers.next = ids[next];
          return {
            layout: 'list',
            nodes: vals.map((v, i) => ({
              id: ids[i],
              val: v,
              tag: i === headIdx ? 'head' : ''
            })),
            edges,
            directed: true,
            pointers,
            active,
            done,
            found
          };
        };

        const nameOf = (idx) => (idx >= 0 ? String(vals[idx]) : 'null');

        let prev = -1;
        let curr = n > 0 ? 0 : -1;

        steps.push({
          items: [],
          graph: makeGraph({ prev, curr, headIdx: n > 0 ? 0 : -1 }),
          say: `Start with prev = null and curr at head (${nameOf(curr)}). Every arrow still points right.`,
          vars: { prev: 'null', curr: nameOf(curr), next: '—' },
          pseudoLine: [0, 1],
          cppLine: [7, 8]
        });

        while (curr !== -1) {
          const next = nextOf[curr];
          const doneList = [...reversed].map((i) => ids[i]);

          steps.push({
            items: [],
            graph: makeGraph({
              prev,
              curr,
              next,
              active: [ids[curr]],
              done: doneList,
              headIdx: 0
            }),
            say: `Save next = curr.next (${nameOf(next)}) so we do not lose the rest of the list when flipping ${vals[curr]}.`,
            vars: { prev: nameOf(prev), curr: nameOf(curr), next: nameOf(next) },
            pseudoLine: 3,
            cppLine: 10
          });

          nextOf[curr] = prev;
          reversed.add(curr);

          steps.push({
            items: [],
            graph: makeGraph({
              prev,
              curr,
              next,
              active: [ids[curr]],
              done: [...reversed].map((i) => ids[i]),
              headIdx: 0,
              flippedEdge: curr
            }),
            say: prev === -1
              ? `Flip ${vals[curr]}.next to null — the old head becomes the new tail.`
              : `Flip ${vals[curr]}.next to point backward to ${vals[prev]}.`,
            vars: { prev: nameOf(prev), curr: nameOf(curr), next: nameOf(next) },
            pseudoLine: 4,
            cppLine: 11
          });

          prev = curr;
          curr = next;

          steps.push({
            items: [],
            graph: makeGraph({
              prev,
              curr,
              active: curr >= 0 ? [ids[curr]] : [],
              done: [...reversed].map((i) => ids[i]),
              headIdx: 0
            }),
            say: `Slide pointers forward: prev moves to ${nameOf(prev)}, curr moves to ${nameOf(curr)}.`,
            vars: { prev: nameOf(prev), curr: nameOf(curr), next: '—' },
            pseudoLine: [5, 6],
            cppLine: [12, 13]
          });
        }

        // Read back the reversed list by following `nextOf` starting from `prev`.
        const out = [];
        for (let p = prev; p !== -1; p = nextOf[p]) {
          out.push(vals[p]);
        }

        steps.push({
          items: [],
          graph: makeGraph({
            prev,
            found: prev >= 0 ? [ids[prev]] : [],
            done: [...ids],
            headIdx: prev
          }),
          say: prev >= 0
            ? `curr is null, so stop and return prev (${vals[prev]}) as the new head. Reversed order: [${out.join(', ')}].`
            : 'The list is empty, so return null.',
          vars: { prev: nameOf(prev), curr: 'null' },
          pseudoLine: 7,
          cppLine: 15,
          result: out
        });

        return steps;
      }
    }
  ],
  slips: [
    'Writing `curr->next = prev` before saving `next = curr->next`, which immediately drops the rest of the list.',
    'Returning `head` instead of `prev` at the end — `head` is now the tail of the reversed list.',
    'Initializing `prev` to `head` instead of `nullptr`, which creates a two-node cycle at the start of the list.'
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'The three-pointer pass visits each of the $n$ nodes once and rewires one pointer per node.',
    space: '$O(1)$',
    spaceExplain: 'Only three pointers (`prev`, `curr`, `next`) are stored regardless of list length.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/reverse-a-ll',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/reverse-a-singly-linked-list'
  }
};
