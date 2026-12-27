// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const slow = [
  'procedure cloneList(head):',
  '  twin = empty map',
  '  for each node in list:',
  '    twin[node] = new node with node.val',
  '  for each node in list:',
  '    twin[node].next = twin[node.next]',
  '    twin[node].random = twin[node.random]',
  '  return twin[head]'
];

const fast = [
  'procedure cloneList(head):',
  '  if head is null: return null',
  '  for each original node:',
  '    put its copy right behind it',
  '  for each original node:',
  '    if node.random is not null:',
  '      node.next.random = node.random.next',
  '  copyHead = head.next',
  '  for each original node:',
  '    copy = node.next',
  '    node.next = copy.next',
  '    if copy.next is not null: copy.next = copy.next.next',
  '  return copyHead'
];

// The originals on top (o0, o1, ...), the copies below (c0, c1, ...).
const draw = (vals, copies, next, random, pointers, active) => {
  const n = vals.length;
  const X = (i) => (n > 1 ? Math.round((90 * i) / (n - 1)) : 40);
  return {
    layout: 'free', directed: true,
    nodes: [...vals.map((val, i) => ({ id: `o${i}`, val, x: X(i), y: 25 })), ...vals.slice(0, copies).map((val, i) => ({ id: `c${i}`, val, x: X(i) + 8, y: 80 }))],
    edges: [...Object.entries(next).filter(([, to]) => to).map(([from, to]) => ({ from, to, ...(from[0] === 'c' ? { tone: 'sage' } : {}) })), ...Object.entries(random).filter(([from, to]) => to && from !== to).map(([from, to]) => ({ from, to, tone: 'clay' }))],
    pointers, active
  };
};
const say = (vals, i) => (i < 0 ? 'null' : vals[i]);

export default {
  slug: 'clone-a-ll-with-random-and-next-pointer',
  topic: 'linked-list',
  title: 'Clone a LL with Random and Next Pointer',
  summary: 'Each node has two arrows: `next` leads to the following node, `random` to any node of the list or to nothing. Make a copy of the whole list with new nodes only. In this lesson, `random[i]` is the place (counted from $0$) that node $i$ leads to, or $-1$. The result shows, for each copied node, its value and that place.',
  defaultInput: { vals: [7, 3, 9], random: [2, 0, -1] },
  extraInputs: [{ vals: [5], random: [0] }, { vals: [4, 8], random: [-1, -1] }, { vals: [], random: [] }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const n = 2 + Math.floor(Math.random() * 3);
    return { vals: pool.slice(0, n), random: Array.from({ length: n }, () => Math.floor(Math.random() * (n + 1)) - 1) };
  },
  expected({ vals, random }) {
    return vals.map((v, i) => [v, random[i]]);
  },
  cppTest: [
    '#include <vector>',
    '#include <set>',
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 1000; ++t) {',
    '    int n = rand() % 7;',
    '    vector<Node*> a, b;',
    '    vector<int> r;',
    '    for (int i = 0; i < n; ++i) { a.push_back(new Node(rand() % 5)); if (i) a[i - 1]->next = a[i]; }',
    '    for (int i = 0; i < n; ++i) { r.push_back(rand() % (n + 1) - 1); if (r[i] >= 0) a[i]->random = a[r[i]]; }',
    '    Node* got = cloneList(n ? a[0] : nullptr);',
    '    for (Node* q = got; q; q = q->next) b.push_back(q);',
    '    if ((int)b.size() != n) return 1;',
    '    set<Node*> olds(a.begin(), a.end());',
    '    for (int i = 0; i < n; ++i) {',
    '      if (olds.count(b[i]) || b[i]->val != a[i]->val) return 1;',
    '      if (b[i]->random != (r[i] >= 0 ? b[r[i]] : nullptr)) return 1;',
    '      if (a[i]->next != (i + 1 < n ? a[i + 1] : nullptr)) return 1;',
    '      if (a[i]->random != (r[i] >= 0 ? a[r[i]] : nullptr)) return 1;',
    '    }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You copy a node whose arrow leads to a node that has no copy yet. What do you write down?',
    uses: [
      { title: 'Deep copies', detail: 'If you duplicate a document with links inside, the links must lead into the new document, not the old one.' },
      { title: 'From old to new', detail: 'The question "who is your copy?" comes back when copying trees and graphs.' }
    ]
  },
  story: {
    title: 'Everyone gets a twin',
    text: 'In a row of people, everyone points to the next person and also to a random one. Now each person gets a twin, and the twins must point to twins. A simple way is a list "person and twin". But there is a way without a list: let each twin stand right behind the original. Then the twin of anybody is simply the next one in the row. So if A points to C, the twin of A must point to the one behind C.'
  },
  guessFirst: {
    question: 'Node A leads to node C with its random arrow. Where must the copy of A lead?',
    choices: ['To C', 'To the copy of C', 'To the copy of A'],
    correctIndex: 1,
    explanation: 'The copy must not touch the old list.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'map-of-twins',
      name: 'A map from old to new',
      wasteful: null,
      idea: 'First make a copy of each node and note which copy belongs to which node. Then set the arrows with the help of these notes.',
      hasCallStack: false,
      pseudo: slow,
      cpp: [
        '#include <unordered_map>',
        'using namespace std;',
        '',
        'struct Node {',
        '    int val;',
        '    Node* next;',
        '    Node* random;',
        '    Node(int v) : val(v), next(nullptr), random(nullptr) {}',
        '};',
        '',
        'Node* cloneList(Node* head) {',
        '    unordered_map<Node*, Node*> twin;',
        '    twin[nullptr] = nullptr;',
        '    Node* node = head;',
        '    while (node != nullptr) {',
        '        twin[node] = new Node(node->val);',
        '        node = node->next;',
        '    }',
        '    node = head;',
        '    while (node != nullptr) {',
        '        twin[node]->next = twin[node->next];',
        '        twin[node]->random = twin[node->random];',
        '        node = node->next;',
        '    }',
        '    return twin[head];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What must be true for the copy?',
          answer: 'It has the same values and arrows, but only new nodes.',
          choices: [
            { text: 'Same shape, new nodes', why: 'An arrow back into the old list would be a mistake.', right: true },
            { text: 'Same nodes, new head', why: 'Then a change in one list would show in the other.' },
            { text: 'Same values, any arrows', why: 'The random arrows must fit too.' }
          ],
          code: ['make a new node for each old one, then set the same arrows'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Why two walks?',
          answer: 'A random arrow can lead to a node that is copied later.',
          choices: [
            { text: 'All copies must exist before the arrows are set', why: 'Then each arrow finds its copy.', right: true },
            { text: 'One walk per arrow', why: 'Both arrows are set in the same walk.' },
            { text: 'To count the nodes first', why: 'The number is not needed.' }
          ],
          code: ['for each node: make a copy', 'for each node: set the arrows of its copy'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you find the end of an arrow in the new list?',
          answer: 'Follow the arrow in the old list and take the copy of that node.',
          choices: [
            { text: 'The copy of where the old arrow leads', why: 'The map gives it at once.', right: true },
            { text: 'The node with the same value', why: 'Values may appear twice.' },
            { text: 'Where the old arrow leads', why: 'That is an old node.' }
          ],
          code: ['for each node: twin[node] = its copy', 'for each node:', '  twin[node].next = twin[node.next]', '  twin[node].random = twin[node.random]'],
          added: [0, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does the map store?',
          answer: 'For each old node its copy.',
          choices: [
            { text: 'Old node to new node', why: 'So you can step over from the old list to the new one.', right: true },
            { text: 'Value to node', why: 'Equal values would clash.' },
            { text: 'New node to old node', why: 'You walk in the old list, so you ask from old to new.' }
          ],
          code: slow,
          added: [1, 3]
        },
        {
          label: '5. The decision (condition)',
          question: 'What if an arrow leads to nothing?',
          answer: 'Then the copy\'s arrow leads to nothing too.',
          choices: [
            { text: 'The copy leads to nothing too', why: 'The map gives `null` for `null`.', right: true },
            { text: 'The copy leads to itself', why: 'That would be another list.' },
            { text: 'The copy leads to the head', why: 'The old one does not.' }
          ],
          code: slow,
          added: [5, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list is empty. What is returned?',
          answer: '`null`, the "copy" of `null`.',
          choices: [
            { text: '`null`', why: 'Both loops do nothing.', right: true },
            { text: 'A new empty node', why: 'There was nothing to copy.' },
            { text: 'An error', why: 'The map knows `null`.' }
          ],
          code: slow,
          added: [7]
        }
      ],
      generateSteps({ vals, random }) {
        const steps = [];
        const n = vals.length;
        const next = Object.fromEntries(vals.map((_, i) => [`o${i}`, i + 1 < n ? `o${i + 1}` : null]));
        const rnd = Object.fromEntries(random.map((r, i) => [`o${i}`, r < 0 ? null : `o${r}`]));
        let copies = 0;
        let asks = 0;
        const push = (at, active, o) => steps.push({ items: [], graph: draw(vals, copies, { ...next }, { ...rnd }, at === null ? {} : { node: `o${at}` }, active), vars: {}, ...o });
        push(null, [], { say: 'Each node has a dark arrow to the next one and a red arrow to a random one. The map is empty.', pseudoLine: 1, cppLine: [11, 12] });
        for (let i = 0; i < n; i++) {
          copies++;
          push(i, [`o${i}`, `c${i}`], { say: `Make a copy of ${vals[i]} and note that it belongs to this node.`, pseudoLine: [2, 3], cppLine: [14, 15, 16] });
        }
        for (let i = 0; i < n; i++) {
          const r = random[i];
          if (asks < 3) {
            asks++;
            const other = r < 0 ? `The copy of ${vals[(i + 1) % n]}` : `The old node ${vals[r]}`;
            push(i, [`o${i}`, `c${i}`], { say: `Now the arrows of the copy of ${vals[i]}.`, pseudoLine: 4, cppLine: 19, ask: ask(`The random arrow of the old ${vals[i]} leads to ${say(vals, r)}. Where must the copy lead?`, [r < 0 ? 'To nothing' : `To the copy of ${vals[r]}`, r < 0 ? 'Both lists must have the same arrows.' : 'New nodes lead to new nodes.', true], [other.replace('The', 'To the'), r < 0 ? 'The old arrow leads to nothing.' : 'Then both lists would be linked.'], r < 0 ? [`To the old node ${vals[i]}`, 'New nodes never lead to old ones.'] : ['To nothing', 'The old arrow leads somewhere.']) });
          }
          next[`c${i}`] = i + 1 < n ? `c${i + 1}` : null;
          rnd[`c${i}`] = r < 0 ? null : `c${r}`;
          push(i, [`c${i}`], { say: `The copy of ${vals[i]}: next leads to ${i + 1 < n ? `the copy of ${vals[i + 1]}` : 'nothing'}, random to ${r < 0 ? 'nothing' : r === i ? 'itself' : `the copy of ${vals[r]}`}.`, pseudoLine: [5, 6], cppLine: [20, 21, 22] });
        }
        if (!n) push(null, [], { say: 'There are no nodes to copy.', pseudoLine: 4, cppLine: 19, ask: ask('What is the copy of an empty list?', ['An empty list', 'null stands for null in the map.', true], ['A list with one node', 'There was no node.'], ['It cannot be copied', 'It can, and nothing has to be done.']) });
        push(null, vals.map((_, i) => `c${i}`), { say: n ? `The copy begins with the new ${vals[0]}.` : 'The copy is empty too.', pseudoLine: 7, cppLine: 24, result: vals.map((v, i) => [v, random[i]]) });
        return steps;
      }
    },
    {
      id: 'twin-behind-each-node',
      name: 'Each copy right behind its original',
      wasteful: 'The map takes room for every node.',
      idea: 'Put each copy into the old list, right behind its original. Then the copy of any node is its next node. Set the random arrows, then pull both lists apart.',
      hasCallStack: false,
      pseudo: fast,
      cpp: [
        'using namespace std;',
        '',
        'struct Node {',
        '    int val;',
        '    Node* next;',
        '    Node* random;',
        '    Node(int v) : val(v), next(nullptr), random(nullptr) {}',
        '};',
        '',
        'Node* cloneList(Node* head) {',
        '    if (head == nullptr) {',
        '        return nullptr;',
        '    }',
        '    Node* node = head;',
        '    while (node != nullptr) {',
        '        Node* copy = new Node(node->val);',
        '        copy->next = node->next;',
        '        node->next = copy;',
        '        node = copy->next;',
        '    }',
        '    node = head;',
        '    while (node != nullptr) {',
        '        if (node->random != nullptr) {',
        '            node->next->random = node->random->next;',
        '        }',
        '        node = node->next->next;',
        '    }',
        '    Node* copyHead = head->next;',
        '    node = head;',
        '    while (node != nullptr) {',
        '        Node* copy = node->next;',
        '        node->next = copy->next;',
        '        if (copy->next != nullptr) {',
        '            copy->next = copy->next->next;',
        '        }',
        '        node = node->next;',
        '    }',
        '    return copyHead;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can you find the copy of a node without a map?',
          answer: 'Put it at a place you can always reach: right behind the node.',
          choices: [
            { text: 'It is always the next node', why: 'So the list itself is the map.', right: true },
            { text: 'Search for the same value', why: 'Values may repeat, and it takes long.' },
            { text: 'Store it in the random arrow', why: 'Then the old random arrow would be lost.' }
          ],
          code: ['put each copy behind its original, set the arrows, pull apart'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which three walks are there?',
          answer: 'Insert the copies, set the random arrows, separate the lists.',
          choices: [
            { text: 'Insert, set, separate', why: 'Each walk needs the one before it to be finished.', right: true },
            { text: 'Insert, separate, set', why: 'Once apart, the copies cannot be found any more.' },
            { text: 'Set, insert, separate', why: 'Without copies there is nothing to set.' }
          ],
          code: ['walk 1: insert the copies', 'walk 2: set the random arrows', 'walk 3: separate the lists'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What is the copy of `node.random`?',
          answer: '`node.random.next`.',
          choices: [
            { text: '`node.random.next`', why: 'The copy stands right behind its original.', right: true },
            { text: '`node.next.random`', why: 'That is the arrow to be set.' },
            { text: '`node.random`', why: 'That is the old node.' }
          ],
          code: ['walk 1: insert the copies', 'walk 2: node.next.random = node.random.next', 'walk 3: separate the lists'],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store before separating?',
          answer: 'The head of the copy.',
          choices: [
            { text: '`copyHead`', why: 'After the separation no arrow leads there from the old list.', right: true },
            { text: 'All copies', why: 'They hang together by themselves.' },
            { text: 'The length', why: '`null` shows the end.' }
          ],
          code: [fast[0], ...fast.slice(2, 5), '    copy.random = copy of node.random', fast[7], fast[8], '    give node and copy their own next arrows', fast[12]],
          added: [5, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why test `node.random` for `null`?',
          answer: '`null` has no next node to read.',
          choices: [
            { text: '`null.next` cannot be read', why: 'The copy\'s arrow then simply stays `null`.', right: true },
            { text: 'Such nodes are not copied', why: 'They are copied like all others.' },
            { text: 'To save time', why: 'It is needed, not only faster.' }
          ],
          code: [fast[0], ...fast.slice(2)],
          added: [4, 5, 8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What about the last copy when separating?',
          answer: 'Behind it is nothing, so its arrow stays `null`.',
          choices: [
            { text: 'Its `next` stays `null`', why: 'There is no further copy.', right: true },
            { text: 'It leads to the head', why: 'That would make a loop.' },
            { text: 'It is removed', why: 'It belongs to the copy.' }
          ],
          code: fast,
          added: [1, 11]
        }
      ],
      generateSteps({ vals, random }) {
        const steps = [];
        const n = vals.length;
        const next = Object.fromEntries(vals.map((_, i) => [`o${i}`, i + 1 < n ? `o${i + 1}` : null]));
        const rnd = Object.fromEntries(random.map((r, i) => [`o${i}`, r < 0 ? null : `o${r}`]));
        let copies = 0;
        let asks = 0;
        const push = (at, active, o) => steps.push({ items: [], graph: draw(vals, copies, { ...next }, { ...rnd }, at === null ? {} : { node: `o${at}` }, active), vars: {}, ...o });
        if (!n) {
          push(null, [], { say: 'The list is empty.', pseudoLine: 1, cppLine: 10, ask: ask('What is the copy of an empty list?', ['An empty list', 'null is returned at once.', true], ['A list with one node', 'There was no node.'], ['It cannot be copied', 'It can, and nothing has to be done.']) });
          push(null, [], { say: 'The copy is empty too.', pseudoLine: 1, cppLine: 11, result: [] });
          return steps;
        }
        push(0, ['o0'], { say: 'Dark arrows lead to the next node, red ones to a random node. First insert the copies.', pseudoLine: 2, cppLine: [13, 14] });
        for (let i = 0; i < n; i++) {
          copies++;
          next[`c${i}`] = next[`o${i}`];
          next[`o${i}`] = `c${i}`;
          push(i, [`o${i}`, `c${i}`], { say: `Put the copy of ${vals[i]} right behind it.`, pseudoLine: [2, 3], cppLine: [14, 15, 16, 17, 18] });
        }
        for (let i = 0; i < n; i++) {
          const r = random[i];
          if (asks < 3) {
            asks++;
            push(i, [`o${i}`, `c${i}`], { say: `Set the random arrow of the copy of ${vals[i]}. The old one leads to ${say(vals, r)}.`, pseudoLine: [4, 5], cppLine: [21, 22], ask: ask('Where must the copy lead?', r < 0 ? ['To nothing', 'The old arrow leads to nothing.', true] : [`To the node right behind the old ${vals[r]}`, 'There stands its copy.', true], [r < 0 ? 'To the node right behind it' : `To the old ${vals[r]}`, r < 0 ? 'The old arrow leads to nothing.' : 'New nodes must lead to new nodes.'], r < 0 ? ['To its original', 'New nodes never lead to old ones.'] : ['To nothing', 'The old arrow leads somewhere.']) });
          }
          rnd[`c${i}`] = r < 0 ? null : `c${r}`;
          push(i, [`c${i}`], { say: r < 0 ? 'It stays null.' : r === i ? 'It leads to itself.' : `It leads to the copy of ${vals[r]}.`, pseudoLine: r < 0 ? 5 : [5, 6], cppLine: r < 0 ? [22, 25] : [22, 23, 25] });
        }
        push(null, ['c0'], { say: `Remember the head of the copy, the new ${vals[0]}.`, pseudoLine: 7, cppLine: 27 });
        for (let i = 0; i < n; i++) {
          next[`o${i}`] = i + 1 < n ? `o${i + 1}` : null;
          next[`c${i}`] = i + 1 < n ? `c${i + 1}` : null;
          push(i, [`o${i}`, `c${i}`], { say: i + 1 < n ? `The old ${vals[i]} leads to the old ${vals[i + 1]} again, its copy to the new ${vals[i + 1]}.` : `Both nodes with ${vals[i]} are the last ones of their lists.`, pseudoLine: [8, 9, 10, 11], cppLine: i + 1 < n ? [29, 30, 31, 32, 33, 35] : [29, 30, 31, 32, 35] });
        }
        push(null, vals.map((_, i) => `c${i}`), { say: 'Both lists are apart. The copy is done.', pseudoLine: 12, cppLine: 37, result: vals.map((v, i) => [v, random[i]]) });
        return steps;
      }
    }
  ],
  slips: [
    'Letting a copy lead to an old node.',
    'Finding copies by value. With equal values it goes wrong.',
    'Leaving the old list changed after the copy is made.'
  ],
  quiz: [
    {
      q: 'Why can the random arrows not be set while the copies are being inserted?',
      choices: [
        { text: 'The node they lead to may have no copy yet', why: 'Random arrows can also lead forwards.', right: true },
        { text: 'The values are not copied yet', why: 'Each copy has its value from the start.' },
        { text: 'They could be', why: 'For arrows that lead forwards it fails.' }
      ]
    },
    {
      q: 'After inserting the copies, how long is the list?',
      choices: [
        { text: 'Twice as long', why: 'Each node has one copy.', right: true },
        { text: 'As long as before', why: 'New nodes were added.' },
        { text: 'One node longer', why: 'Each node gets its own copy.' }
      ]
    },
    {
      q: 'What does "deep copy" mean?',
      choices: [
        { text: 'The new list shares no node with the old one', why: 'A change in one does not show in the other.', right: true },
        { text: 'Only the head is new', why: 'Then all other nodes would be shared.' },
        { text: 'The copy is stored in a file', why: 'It has nothing to do with files.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Three walks through the list.',
    space: '$O(1)$',
    spaceExplain: 'Apart from the copy itself, only a few fingers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/clone-a-ll-with-random-and-next-pointer',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/clone-linked-list-random-pointer'
  }
};
