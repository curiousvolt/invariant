// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure flatten(head):',
  '  if head is null or head.next is null:',
  '    return head',
  '  rest = flatten(head.next)',
  '  head.next = null',
  '  return merge(head, rest)'
];

export default {
  slug: 'flattening-of-ll',
  topic: 'linked-list',
  title: 'Flattening of LL',
  summary: 'Each node has two arrows: `next` leads to the head of the next column, `child` leads down in the same column. Each column is sorted from top to bottom. Make one sorted column out of all, using only `child` arrows. In this lesson the input is a list of columns.',
  defaultInput: { columns: [[5, 9], [3, 11], [7, 8]] },
  extraInputs: [{ columns: [[4, 6]] }, { columns: [] }, { columns: [[8], [2]] }],
  makeInput() {
    const pool = Array.from({ length: 24 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    return { columns: Array.from({ length: 2 + Math.floor(Math.random() * 2) }, () => pool.splice(0, 1 + Math.floor(Math.random() * 2)).sort((x, y) => x - y)) };
  },
  expected({ columns }) {
    return columns.flat().sort((x, y) => x - y);
  },
  cppTest: [
    '#include <vector>',
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    Node* head = nullptr;',
    '    vector<int> all, got;',
    '    int cols = rand() % 5;',
    '    while (cols--) {',
    '      vector<int> v(1 + rand() % 4);',
    '      for (int& x : v) { x = rand() % 9; all.push_back(x); }',
    '      sort(v.rbegin(), v.rend());',
    '      Node* top = nullptr;',
    '      for (int x : v) { Node* q = new Node(x); q->child = top; top = q; }',
    '      top->next = head; head = top;',
    '    }',
    '    sort(all.begin(), all.end());',
    '    for (Node* q = flatten(head); q; q = q->child) { if (q->next) return 1; got.push_back(q->val); }',
    '    if (got != all) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A list whose nodes are lists. It looks new, but it is only merging, done again and again.',
    uses: [
      { title: 'Many sorted parts', detail: 'Results from several machines, each sorted, become one sorted list.' },
      { title: 'Two arrows, two meanings', detail: 'One arrow leads to the next group, the other to the next member of the group.' }
    ]
  },
  story: {
    title: 'Roll up from the right',
    text: 'Sorted columns stand side by side. Take the two at the far right and merge them into one. Now there is one column less. Merge it with its left neighbour, and so on, until one is left. You need a way to go back to the left, though the arrows only lead to the right. A recursive call does that by itself: it goes to the end first and works on the way back.'
  },
  guessFirst: {
    question: 'There are $4$ columns. How many merges are needed?',
    choices: ['$3$', '$4$', '$6$'],
    correctIndex: 0,
    explanation: 'Each merge makes one column out of two, so $4$ become $1$ after three merges.'
  },
  onlyOneNote: 'You can also collect all values, sort them and build a new column. That does not use that the columns are sorted.',
  approaches: [
    {
      id: 'merge-from-the-right',
      name: 'Merge from the right',
      wasteful: null,
      idea: 'Flatten everything to the right of the first column with the same procedure. Then merge the first column with the result.',
      hasCallStack: true,
      pseudo: plan,
      cpp: [
        'using namespace std;',
        '',
        'struct Node {',
        '    int val;',
        '    Node* next;',
        '    Node* child;',
        '    Node(int v) : val(v), next(nullptr), child(nullptr) {}',
        '};',
        '',
        'Node* merge(Node* a, Node* b) {',
        '    Node dummy(0);',
        '    Node* last = &dummy;',
        '    while (a != nullptr && b != nullptr) {',
        '        if (a->val <= b->val) {',
        '            last->child = a;',
        '            a = a->child;',
        '        } else {',
        '            last->child = b;',
        '            b = b->child;',
        '        }',
        '        last = last->child;',
        '    }',
        '    last->child = a != nullptr ? a : b;',
        '    return dummy.child;',
        '}',
        '',
        'Node* flatten(Node* head) {',
        '    if (head == nullptr || head->next == nullptr) {',
        '        return head;',
        '    }',
        '    Node* rest = flatten(head->next);',
        '    head->next = nullptr;',
        '    return merge(head, rest);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you do with two neighbouring columns?',
          answer: 'Merge them, for both are sorted.',
          choices: [
            { text: 'Merge them', why: 'Comparing the two top nodes is enough each time.', right: true },
            { text: 'Put one under the other', why: 'Then the column would not be sorted.' },
            { text: 'Sort all values anew', why: 'They are sorted within each column already.' }
          ],
          code: ['merge the columns until one is left'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What does the call for the first column leave to another call?',
          answer: 'All the columns to its right.',
          choices: [
            { text: 'Flattening everything to the right', why: 'That is the same task with one column less.', right: true },
            { text: 'Merging the first column', why: 'That is its own part.' },
            { text: 'Sorting the first column', why: 'It is sorted.' }
          ],
          code: ['procedure flatten(head):', '  rest = everything to the right, flattened', '  merge the first column with rest'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Which arrow links the merged nodes?',
          answer: '`child`, the one leading down.',
          choices: [
            { text: '`child`', why: 'The result is to be one column.', right: true },
            { text: '`next`', why: 'It leads to other columns, and there are none left.' },
            { text: 'Both', why: 'One arrow per node is enough.' }
          ],
          code: ['procedure flatten(head):', '  rest = flatten(head.next)', '  return merge(head, rest)'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why is `head.next` set to `null`?',
          answer: 'The next column is part of the result now. The old arrow would be wrong.',
          choices: [
            { text: 'The old arrow has no use any more', why: 'In the result, only `child` arrows count.', right: true },
            { text: 'To lose the next column', why: 'It is not lost, `rest` holds it.' },
            { text: 'To save room', why: 'The arrow has its place in the node anyway.' }
          ],
          code: ['procedure flatten(head):', '  rest = flatten(head.next)', '  head.next = null', '  return merge(head, rest)'],
          added: [2]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does a call stop calling?',
          answer: 'When its column has no neighbour to the right.',
          choices: [
            { text: 'At the last column', why: 'One column is flat and sorted already.', right: true },
            { text: 'At the first column', why: 'There the calls begin.' },
            { text: 'When a column has one node', why: 'There may be more columns.' }
          ],
          code: ['procedure flatten(head):', '  if there is no next column:', '    return head', '  rest = flatten(head.next)', '  head.next = null', '  return merge(head, rest)'],
          added: [1, 2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What if there are no columns at all?',
          answer: '`null` is returned.',
          choices: [
            { text: 'The answer is `null`', why: 'Test this before reading `head.next`.', right: true },
            { text: 'An error', why: 'Only without the test.' },
            { text: 'A column with $0$', why: 'Nothing is added.' }
          ],
          code: plan,
          added: [1, 2]
        }
      ],
      generateSteps({ columns }) {
        const steps = [];
        const cols = columns.map((c) => [...c]);
        const n = cols.length;
        const tall = Math.max(1, columns.flat().length - 1);
        const stack = [];
        const push = (active, o) => {
          const X = (c) => (n > 1 ? Math.round((100 * c) / (n - 1)) : 50);
          const live = cols.map((c, i) => [c, i]).filter(([c]) => c.length);
          steps.push({
            items: [],
            graph: {
              layout: 'free', directed: true,
              nodes: live.flatMap(([c, i]) => c.map((val, r) => ({ id: `v${val}`, val, x: X(i), y: Math.round((100 * r) / tall) }))),
              edges: [...live.flatMap(([c]) => c.slice(1).map((val, r) => ({ from: `v${c[r]}`, to: `v${val}` }))), ...live.slice(1).map(([c], i) => ({ from: `v${live[i][0][0]}`, to: `v${c[0]}`, label: 'next', tone: 'clay' }))],
              pointers: {}, active: active.flatMap((i) => cols[i].map((v) => `v${v}`))
            },
            callStack: [...stack], vars: {}, ...o
          });
        };
        const name = (i) => `the column ${cols[i].join(', ')}`;
        if (!n) {
          stack.push('flatten(null)');
          push([], { say: 'There are no columns.', pseudoLine: 1, cppLine: 27, ask: ask('What is the result?', ['An empty column', 'null is returned.', true], ['A column with 0', 'Nothing is added.'], ['An error', 'The first line catches this case.']) });
          push([], { say: 'The result is empty too.', pseudoLine: 2, cppLine: 28, result: [] });
          return steps;
        }
        for (let i = 0; i < n - 1; i++) {
          stack.push(`flatten(${cols[i][0]})`);
          push([i], { say: `${name(i)} has a neighbour. First flatten what is to the right.`.replace('the', 'The'), pseudoLine: 3, cppLine: 30 });
        }
        stack.push(`flatten(${cols[n - 1][0]})`);
        if (n === 1) push([0], { say: 'There is only one column.', pseudoLine: 1, cppLine: 27, ask: ask('How many merges are needed?', ['0', 'One column is the result already.', true], ['1', 'There is nothing to merge it with.'], ['2', 'There is only one column.']) });
        push([n - 1], { say: `${name(n - 1)} is the last one. It is returned as it is.`.replace('the', 'The'), pseudoLine: [1, 2], cppLine: [27, 28], ...(n === 1 ? { result: [...cols[0]] } : {}) });
        stack.pop();
        for (let i = n - 2; i >= 0; i--) {
          const [a, b] = [cols[i], cols[i + 1]];
          const merged = [...a, ...b].sort((x, y) => x - y);
          const [small, big] = [Math.min(a[0], b[0]), Math.max(a[0], b[0])];
          push([i, i + 1], { say: `Back in the call for ${a[0]}. Merge ${a.join(', ')} with ${b.join(', ')}.`, pseudoLine: [4, 5], cppLine: [31, 32], ask: ask('Which node is on top of the merged column?', [`${small}`, 'It is the smaller of the two top nodes.', true], [`${big}`, `${small} is smaller.`], ['The one from the left column, whatever its value', 'Then the column might not be sorted.']) });
          cols[i] = merged;
          cols[i + 1] = [];
          push([i], { say: `One column: ${merged.join(', ')}.`, pseudoLine: 5, cppLine: 32, ...(i ? {} : { result: [...merged] }) });
          stack.pop();
        }
        return steps;
      }
    }
  ],
  slips: [
    'Mixing up the two arrows. Merging runs along `child`, not `next`.',
    'Leaving old `next` arrows in the result.',
    'Merging from the left by hand and losing the way to the next column.'
  ],
  quiz: [
    {
      q: 'There are $k$ columns with $m$ nodes each. Which merge is the longest?',
      choices: [
        { text: 'The last one', why: 'The first column meets all the others, already joined.', right: true },
        { text: 'The first one', why: 'It joins only two columns.' },
        { text: 'All are equally long', why: 'The joined column grows.' }
      ]
    },
    {
      q: 'How could you merge with less work when there are many columns?',
      choices: [
        { text: 'Merge them in pairs, then the results in pairs', why: 'Then each node is merged only about $\\log k$ times.', right: true },
        { text: 'Begin on the left', why: 'That is the same amount of work.' },
        { text: 'Leave the columns as they are', why: 'Then the result is not one column.' }
      ]
    },
    {
      q: 'Why does the recursion go to the right end first?',
      choices: [
        { text: 'Each call needs the finished rest before it merges', why: 'So the last column is done first.', right: true },
        { text: 'The largest values are there', why: 'Values can be anywhere.' },
        { text: 'The last column is the shortest', why: 'Its length does not matter.' }
      ]
    }
  ],
  cost: {
    time: '$O(k \\cdot n)$',
    timeExplain: 'There are $k - 1$ merges for $k$ columns, and each passes at most all $n$ nodes.',
    space: '$O(k)$',
    spaceExplain: 'One open call for each column.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/flattening-of-ll',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/flatten-linked-list'
  }
};
