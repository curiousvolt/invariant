export default {
  slug: 'reverse-a-ll',
  topic: 'linked-list',
  title: 'Reverse a LL',
  summary: 'Turn a linked list around, so the last node becomes the first and every link points the other way.',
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
    hook: 'In a linked list each box (node) only knows the next one. Reversing it teaches you to change those links without losing the rest of the list.',
    uses: [
      {
        title: 'A building block for other problems',
        detail: 'Checking whether a list reads the same both ways, adding numbers stored with the biggest digit first, and reversing a list $k$ nodes at a time all use this link flip.'
      },
      {
        title: 'No extra nodes',
        detail: 'Turning the $\\text{next}$ links around reverses the whole list without making a single new node.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'Think of a line of children, each pointing at the one in front. To make a child point backward, first remember who was in front. Otherwise nobody knows where the rest of the line is.'
  },
  guessFirst: {
    question: 'You walk along a long chain of nodes and turn each arrow around, making no new nodes. What must you be holding on to at each step?',
    choices: [
      'The node behind, this node and the one ahead',
      'Every node, so that none of them gets lost',
      'Only the node you are standing on right now'
    ],
    correctIndex: 0,
    explanation: 'You need the node behind (prev) to point back to, the current node (curr) to change, and the node ahead (next) saved so you can walk on. Three pointers are enough for any length.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'stack',
      name: 'Stack (copy values)',
      wasteful: null,
      idea: 'Walk the list once and push every value onto a stack. Walk it again and write into each node the value popped from the top.',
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
          question: 'A list reads $10 \\to 20 \\to 30$ and you may only change the numbers, not the arrows. How do you get $30, 20, 10$?',
          answer: 'Put every value on a stack, then walk again and write them back. A stack gives back the last thing put in first.',
          choices: [
            { text: 'Copy each value into the node after it', why: 'That writes over a value before you have saved it.' },
            { text: 'Push every value on a stack, then write them back', why: 'They come off in the opposite order.', right: true },
            { text: 'Put every value in a queue, then write them back', why: 'A queue gives them back in the same order.' }
          ],
          code: [
            'push all node values onto a stack, then pop them back into the list'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (two walks)',
          question: 'How many times do you walk along the list with this plan?',
          answer: 'Twice: once to collect the values, once to write them back.',
          choices: [
            { text: 'Twice', why: 'First read them all, then write them all.', right: true },
            { text: 'Once', why: 'The last value must be read before the first node can be changed.' },
            { text: 'Once for every node', why: 'The stack saves you from going back to the start each time.' }
          ],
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
          question: 'You are standing on a node, called $\\text{curr}$. What do you do in each of the two walks?',
          answer: 'First walk: push its value and move on. Second walk: put the popped value in it and move on. ($\\text{val}$ is the number in a node.)',
          choices: [
            { text: 'Push in the first walk, pop into the node in the second', why: 'Each walk has one job, then you step to the next node.', right: true },
            { text: 'Push and pop at the same node in the first walk', why: 'You would get the same value straight back.' },
            { text: 'Push the node\'s arrow in both walks', why: 'This plan changes values, not arrows.' }
          ],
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
          question: 'Before the second walk starts, what must you set up again?',
          answer: 'Move $\\text{curr}$ back to $\\text{head}$, the first node. The stack starts empty before the first walk.',
          choices: [
            { text: 'Nothing, $\\text{curr}$ is ready', why: '$\\text{curr}$ has walked off the end and is null.' },
            { text: 'Set $\\text{curr}$ back to the head', why: 'The second walk also starts at the first node.', right: true },
            { text: 'Empty the stack', why: 'The stack holds the values you are about to use.' }
          ],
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
          question: 'How does the loop know there are no more nodes? (null means "no node".)',
          answer: 'Loop while $\\text{curr}$ is not null.',
          choices: [
            { text: 'When $\\text{curr}$ becomes null', why: 'The last node points to null, so stepping past it gives null.', right: true },
            { text: 'When $\\text{curr.next}$ is null', why: 'The loop would stop before handling the last node.' },
            { text: 'When the value is $0$', why: '$0$ can be an ordinary value in the list.' }
          ],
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
          question: 'The list is empty, so $\\text{head}$ is null. What does this code do?',
          answer: 'Both loops are skipped and it returns $\\text{head}$, which is null. Otherwise it returns the same first node with new values.',
          choices: [
            { text: 'Both loops are skipped and null comes back', why: 'This needs no special case.', right: true },
            { text: 'It crashes on the first push', why: 'The loop test fails at once, so nothing is pushed.' },
            { text: 'It returns a new node holding $0$', why: 'The code never makes a node.' }
          ],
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
          say: `Start walk 1 with an empty stack and curr at ${n > 0 ? `head (${vals[0]})` : 'null'}.`,
          ...(n > 1 && {
            ask: {
              q: 'You will push the values from the head to the last node. Which value will be on top of the stack at the end?',
              choices: [
                { text: 'The value of the first node', why: 'It goes in first, so it ends up at the bottom.' },
                { text: 'The value of the last node', why: 'It is pushed last, so nothing is put on top of it.', right: true },
                { text: 'The biggest value', why: 'A stack keeps the order of arrival, not the order of size.' }
              ]
            }
          }),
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
            say: `Walk 1: push ${vals[i]} onto the stack, then move curr to ${i + 1 < n ? vals[i + 1] : 'null'}.`,
            vars: { curr: vals[i], stackSize: stack.length },
            pseudoLine: [3, 4],
            cppLine: [13, 14]
          });
        }

        steps.push({
          items: [],
          graph: makeGraph({ curr: n > 0 ? ids[0] : null }),
          trays: stackTray(),
          say: 'Walk 1 is done. curr goes back to the head, and walk 2 will write into each node.',
          ...(n > 1 && {
            ask: {
              q: 'curr is back at the first node. Which value gets written into it?',
              choices: [
                { text: 'The value that was pushed last', why: 'A stack gives back the newest value first.', right: true },
                { text: 'The value that was pushed first', why: 'That one is at the bottom and comes out last.' },
                { text: 'The value the node already has', why: 'It would leave the list as it was.' }
              ]
            }
          }),
          vars: { curr: n > 0 ? vals[0] : 'null', stackSize: stack.length },
          pseudoLine: 5,
          cppLine: 16
        });

        const doneIds = [];
        for (let i = 0; i < n; i++) {
          const popped = stack.pop();
          vals[i] = popped.val;
          doneIds.push(ids[i]);
          const top = stack.length ? stack[stack.length - 1].val : null;
          steps.push({
            ...(i < 2 && i < n - 1 && {
              ask: {
                q: `Node ${i} is written and the stack now has ${top} on top. What goes into node ${i + 1}?`,
                choices: [
                  { text: 'The value on top of the stack', why: `${top} comes out next.`, right: true },
                  { text: 'The value at the bottom of the stack', why: 'The bottom value comes out last.' },
                  { text: `The value just written into node ${i}`, why: 'Each popped value is used only once.' }
                ]
              }
            }),
            items: [],
            graph: makeGraph({ curr: ids[i], active: [ids[i]], done: [...doneIds] }),
            trays: stackTray(),
            say: `Walk 2: pop ${popped.val} from the stack into node ${i}, then move curr on.`,
            vars: { curr: vals[i], popped: popped.val, stackSize: stack.length },
            pseudoLine: [7, 8],
            cppLine: [18, 19, 20]
          });
        }

        steps.push({
          items: [],
          graph: makeGraph({ found: n > 0 ? [ids[0]] : [], done: [...ids] }),
          trays: stackTray(),
          say: `Done. The values are now in reverse order: [${vals.join(', ')}].`,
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
      wasteful: 'The stack copies every value, which costs $O(n)$ extra memory and two walks, when the arrows can be turned around in one walk.',
      idea: 'Walk down the list with `prev`, `curr` and `next`. At each node, save `curr.next` in `next`, point `curr.next` back to `prev`, and move `prev` and `curr` one step on.',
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
          question: 'The list is $10 \\to 20 \\to 30$. You want the reverse without copying any value. What can you change?',
          answer: 'Turn each arrow around, one node at a time.',
          choices: [
            { text: 'Make the head point at the tail', why: 'The arrows in between still run forward.' },
            { text: 'Move the numbers into new nodes', why: 'That is copying, and it uses extra memory.' },
            { text: 'Turn every arrow to point at the node behind', why: 'The same nodes now read in the opposite order.', right: true }
          ],
          code: [
            'walk through the list and flip each node\'s next arrow to point backward'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (single walk)',
          question: 'How many times should you need to visit each node?',
          answer: 'Once, in a single walk from the old first node to the old last.',
          choices: [
            { text: 'Once', why: 'Each arrow can be turned as you pass.', right: true },
            { text: 'Twice', why: 'The second walk would have nothing left to do.' },
            { text: 'Once for each node after it', why: 'There is no need to go back for any node.' }
          ],
          code: [
            'while there is a current node:',
            '  flip its next arrow backward and step forward'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You are on $20$. You want its arrow to point back to $10$. What must you do first?',
          answer: 'Save $\\text{next} = \\text{curr.next}$, then flip $\\text{curr.next} = \\text{prev}$, then move $\\text{prev}$ and $\\text{curr}$ along.',
          choices: [
            { text: 'Remember the node after $20$', why: 'Once the arrow turns, this is the only way to reach $30$.', right: true },
            { text: 'Change the arrow of $20$ straight away', why: 'You would lose the only link to $30$.' },
            { text: 'Change the arrow of $10$ again', why: '$10$ is already done.' }
          ],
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
          question: 'Before the first flip, what should $\\text{prev}$ (the node behind) and $\\text{curr}$ (the node you are on) be?',
          answer: '$\\text{prev}$ is null and $\\text{curr}$ is the head, because the old head will become the end of the list.',
          choices: [
            { text: 'Both are the head', why: 'The head would end up pointing at itself.' },
            { text: '$\\text{prev}$ is null, $\\text{curr}$ is the head', why: 'There is nothing behind the first node.', right: true },
            { text: '$\\text{prev}$ is the head, $\\text{curr}$ is the second node', why: 'The head would then be left with its old arrow.' }
          ],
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
          question: 'When is every arrow turned?',
          answer: 'Keep going while $\\text{curr}$ is not null. When it becomes null, $\\text{prev}$ is on the last node you flipped.',
          choices: [
            { text: 'When $\\text{curr}$ is null', why: 'Then every node has been stood on and flipped.', right: true },
            { text: 'When $\\text{curr.next}$ is null', why: 'The last node would not get its arrow turned.' },
            { text: 'When $\\text{prev}$ is null', why: '$\\text{prev}$ is null at the very start, before any work.' }
          ],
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
          question: 'The walk is over. Which node do you hand back as the new start?',
          answer: '$\\text{prev}$. For an empty list the loop never runs and $\\text{prev}$ is null.',
          choices: [
            { text: '$\\text{prev}$', why: 'It stands on the old last node, which is now first.', right: true },
            { text: '$\\text{head}$', why: 'The old head is now the end of the list.' },
            { text: '$\\text{curr}$', why: '$\\text{curr}$ is null here.' }
          ],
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

        let asks = 0;

        steps.push({
          items: [],
          graph: makeGraph({ prev, curr, headIdx: n > 0 ? 0 : -1 }),
          say: `Start with prev = null and curr at head (${nameOf(curr)}). Every arrow still points right.`,
          ...(n > 1 && {
            ask: {
              q: `curr is on ${nameOf(curr)} and you want to turn its arrow around. What comes first?`,
              choices: [
                { text: 'Turn the arrow straight away', why: 'The link to the rest of the list would be lost.' },
                { text: 'Move prev on to the next node', why: 'prev is the node behind curr, not ahead of it.' },
                { text: 'Remember the node after curr', why: 'Then you can still reach it after the arrow turns.', right: true }
              ]
            }
          }),
          vars: { prev: 'null', curr: nameOf(curr), next: 'none' },
          pseudoLine: [0, 1],
          cppLine: [7, 8]
        });

        while (curr !== -1) {
          const next = nextOf[curr];
          const doneList = [...reversed].map((i) => ids[i]);

          const askFlip = asks < 2;
          if (askFlip) asks++;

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
            say: `Save next = curr.next (${nameOf(next)}) so the rest of the list is not lost.`,
            ...(askFlip && {
              ask: {
                q: `next is saved. Where should the arrow of ${vals[curr]} point now?`,
                choices: [
                  { text: `To prev, which is ${nameOf(prev)}`, why: 'The arrow must point at the node behind.', right: true },
                  { text: `To next, which is ${nameOf(next)}`, why: 'That is where it points already, so nothing would change.' },
                  { text: 'To curr itself', why: 'A node pointing at itself makes a loop with no way out.' }
                ]
              }
            }),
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
              ? `Flip ${vals[curr]}.next to null: the old head becomes the new tail.`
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
            say: `Move forward: prev is now ${nameOf(prev)}, and curr is ${nameOf(curr)}.`,
            ...(curr === -1 && {
              ask: {
                q: 'curr has run off the end. Which pointer do you return as the new head?',
                choices: [
                  { text: 'Return head', why: 'The old head is now the last node.' },
                  { text: 'Return prev', why: `prev is on ${nameOf(prev)}, the new first node.`, right: true },
                  { text: 'Return curr', why: 'curr is null, which would mean an empty list.' }
                ]
              }
            }),
            vars: { prev: nameOf(prev), curr: nameOf(curr), next: 'none' },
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
    'Writing `curr->next = prev` before saving `next = curr->next`. The rest of the list is lost.',
    'Returning `head` instead of `prev`. `head` is now the last node of the reversed list.',
    'Starting `prev` at `head` instead of `nullptr`. The first node ends up pointing to itself.'
  ],
  quiz: [
    {
      q: 'The list is $1 \\to 2 \\to 3 \\to 4$. You stop after two rounds of the three-pointer loop. What do you see?',
      choices: [
        { text: '$2 \\to 1$, and separately $3 \\to 4$', why: 'Two arrows are turned. curr is on $3$, which still points forward.', right: true },
        { text: '$4 \\to 3 \\to 2 \\to 1$', why: 'That takes four rounds.' },
        { text: '$2 \\to 1$, and $3$ and $4$ are lost', why: 'curr still holds $3$, so nothing is lost.' }
      ]
    },
    {
      q: 'The list has just one node, $7$. What does the three-pointer method return?',
      choices: [
        { text: 'The same node, pointing to null', why: 'One round sets its arrow to null and returns it.', right: true },
        { text: 'null', why: 'The loop runs once and leaves prev on the node.' },
        { text: 'The same node, pointing to itself', why: 'prev is null when the arrow is set.' }
      ]
    },
    {
      q: 'The list is empty. What does the three-pointer method return?',
      choices: [
        { text: 'A new empty node', why: 'The code never makes a node.' },
        { text: 'null', why: 'prev starts as null and is returned unchanged.', right: true },
        { text: 'It crashes reading curr.next', why: 'The loop never starts, so nothing is read.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Both methods handle each of the $n$ nodes a fixed number of times, so the work grows in step with the list.',
    space: '$O(1)$ with three pointers, $O(n)$ with a stack',
    spaceExplain: 'The three-pointer method keeps only `prev`, `curr` and `next`. The stack method stores all $n$ values.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/reverse-a-ll',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/reverse-a-singly-linked-list'
  }
};
