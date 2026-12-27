// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

const plan = [
  'each node has: a child for each letter, pass = words that go through it, ends = words that end here',
  'root = new node',
  'procedure insert(word):',
  '  walk from the root along the letters, make missing nodes',
  '  add 1 to pass of each node on the way',
  '  add 1 to ends of the last node',
  'procedure countWordsEqualTo(word):',
  '  walk along the letters; if a child is missing: return 0',
  '  return ends of the last node',
  'procedure countWordsStartingWith(prefix):',
  '  walk along the letters; if a child is missing: return 0',
  '  return pass of the last node',
  'procedure erase(word):',
  '  if countWordsEqualTo(word) = 0: return',
  '  walk along the letters, take 1 off pass of each node',
  '  take 1 off ends of the last node'
];

// The tree as a picture. Below each node: words that go through it / words that end there.
const picture = (root, active = [], found = []) => {
  const nodes = [];
  const edges = [];
  const go = (node) => {
    nodes.push({ id: node.id, val: node.c, ...(node === root ? {} : { tag: `${node.pass} / ${node.ends}` }) });
    for (const c of Object.keys(node.child).sort()) {
      edges.push({ from: node.id, to: node.child[c].id, ...(active.includes(node.child[c].id) && active.includes(node.id) ? { tone: 'sage' } : {}) });
      go(node.child[c]);
    }
  };
  go(root);
  return { layout: 'tree', nodes, edges, active: active.slice(-1), done: active.slice(0, -1), found };
};
const short = { insert: 'insert', erase: 'erase', countWordsEqualTo: 'equal to', countWordsStartingWith: 'starting with' };

export default {
  slug: 'trie-implementation-and-advanced-operations',
  topic: 'tries',
  title: 'Trie Implementation and Advanced Operations',
  summary: 'Build a store in which a word can lie several times. `insert(word)` puts one copy in, `erase(word)` takes one copy out if there is one. `countWordsEqualTo(word)` tells how many copies there are. `countWordsStartingWith(prefix)` tells how many stored words begin with these letters.',
  defaultInput: { calls: [['insert', 'car'], ['insert', 'cat'], ['insert', 'cat'], ['countWordsStartingWith', 'ca'], ['countWordsEqualTo', 'cat'], ['erase', 'cat'], ['countWordsStartingWith', 'ca']] },
  extraInputs: [{ calls: [['countWordsEqualTo', 'a']] }, { calls: [['insert', 'ab'], ['erase', 'a'], ['countWordsStartingWith', 'a']] }, { calls: [['insert', 'a'], ['erase', 'a'], ['countWordsEqualTo', 'a']] }],
  makeInput() {
    const word = () => Array.from({ length: 1 + Math.floor(Math.random() * 2) }, () => 'ab'[Math.floor(Math.random() * 2)]).join('');
    const names = ['insert', 'insert', 'erase', 'countWordsEqualTo', 'countWordsStartingWith'];
    const calls = [['insert', word()], ['insert', word()]];
    while (calls.length < 7) calls.push([names[Math.floor(Math.random() * 5)], word()]);
    return { calls: [...calls, ['countWordsStartingWith', word()]] };
  },
  expected({ calls }) {
    const words = [];
    const out = [];
    for (const [name, w] of calls) {
      if (name === 'insert') words.push(w);
      else if (name === 'erase') { if (words.includes(w)) words.splice(words.indexOf(w), 1); }
      else out.push(words.filter((x) => (name === 'countWordsEqualTo' ? x === w : x.startsWith(w))).length);
    }
    return out;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <map>',
    'int main() {',
    '  for (int t = 0; t < 200; ++t) {',
    '    Trie mine;',
    '    map<string, int> ref;',
    '    for (int i = 0; i < 80; ++i) {',
    '      string w;',
    '      int n = 1 + rand() % 3;',
    '      for (int k = 0; k < n; ++k) w += "abz"[rand() % 3];',
    '      int what = rand() % 4;',
    '      if (what == 0) { mine.insert(w); ref[w]++; }',
    '      if (what == 1) { mine.erase(w); if (ref[w] > 0) ref[w]--; }',
    '      if (what == 2 && mine.countWordsEqualTo(w) != ref[w]) return 1;',
    '      if (what == 3) {',
    '        int all = 0;',
    '        for (auto& x : ref) if (x.first.compare(0, w.size(), w) == 0) all += x.second;',
    '        if (mine.countWordsStartingWith(w) != all) return 2;',
    '      }',
    '    }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'How many of ten thousand names begin with "An"? If each node counts who passes by, you just read the number.',
    uses: [
      { title: 'Popular searches', detail: 'A counter at each node tells how often a beginning was typed.' },
      { title: 'Counting while you go', detail: 'Instead of counting at the end, keep each number right after every change.' }
    ]
  },
  story: {
    title: 'A counter at each gate',
    text: 'The park of letters gets counters. At each gate a small counter shows how many words have their path through here. At the end of a path hangs a second counter: how many words end just here. If a word comes in, all gates on its path go up by one. If a word goes out, they go down by one. Then no question needs a search: "How many words begin with ca?" Go to that gate and read the first counter. "How many times is cat here?" Read the second one.'
  },
  guessFirst: {
    question: 'You store `car`, `cat` and `cat`. What does the counter "passes through" say at the node `a`?',
    choices: ['$3$', '$2$', '$1$'],
    correctIndex: 0,
    explanation: 'All three words go through `a`. Each copy counts.'
  },
  onlyOneNote: 'A map from word to number is enough for `countWordsEqualTo`. For beginnings you would have to add each beginning of each word to it, too.',
  approaches: [
    {
      id: 'two-counters',
      name: 'Two counters in each node',
      wasteful: null,
      idea: 'Each node counts the words that go through it and the words that end there. Every insert and erase keeps both right.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <string>',
        'using namespace std;',
        '',
        'struct Node {',
        '    Node* child[26] = {};',
        '    int pass = 0;',
        '    int ends = 0;',
        '};',
        '',
        'class Trie {',
        '    Node* root = new Node();',
        '    Node* walk(string text) {',
        '        Node* node = root;',
        '        for (char c : text) {',
        '            if (!node->child[c - \'a\']) {',
        '                return nullptr;',
        '            }',
        '            node = node->child[c - \'a\'];',
        '        }',
        '        return node;',
        '    }',
        'public:',
        '    void insert(string word) {',
        '        Node* node = root;',
        '        for (char c : word) {',
        '            if (!node->child[c - \'a\']) {',
        '                node->child[c - \'a\'] = new Node();',
        '            }',
        '            node = node->child[c - \'a\'];',
        '            node->pass++;',
        '        }',
        '        node->ends++;',
        '    }',
        '    int countWordsEqualTo(string word) {',
        '        Node* node = walk(word);',
        '        return node ? node->ends : 0;',
        '    }',
        '    int countWordsStartingWith(string prefix) {',
        '        Node* node = walk(prefix);',
        '        return node ? node->pass : 0;',
        '    }',
        '    void erase(string word) {',
        '        if (countWordsEqualTo(word) == 0) {',
        '            return;',
        '        }',
        '        Node* node = root;',
        '        for (char c : word) {',
        '            node = node->child[c - \'a\'];',
        '            node->pass--;',
        '        }',
        '        node->ends--;',
        '    }',
        '};'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Where can you read how many words begin with `ca`?',
          answer: 'At the node `a` below `c`, if it counts the words that go through.',
          choices: [
            { text: 'At the node where `ca` ends', why: 'Each word with this beginning passes there.', right: true },
            { text: 'At the root', why: 'All words start there, not only these.' },
            { text: 'At all nodes below it', why: 'You could count there, but a counter saves the work.' }
          ],
          code: ['a tree of letters, where each node counts its words'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What do all four operations have in common?',
          answer: 'They walk down from the root, one step per letter.',
          choices: [
            { text: 'The walk along the letters', why: 'Only what they do on the way differs.', right: true },
            { text: 'They all make new nodes', why: 'Only `insert` does.' },
            { text: 'They all go through all words', why: 'None of them does.' }
          ],
          code: ['for each operation:', '  start at the root', '  for each letter: go down to its child'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What does `insert` do at each node it comes to?',
          answer: 'It adds $1$ to `pass`.',
          choices: [
            { text: 'Add $1$ to `pass`', why: 'One more word goes through here.', right: true },
            { text: 'Add $1$ to `ends`', why: 'The word ends only at its last node.' },
            { text: 'Set `pass` to $1$', why: 'Then the earlier words would be forgotten.' }
          ],
          code: ['insert(word):', '  walk along the letters, make missing nodes', '  add 1 to pass of each node on the way', '  add 1 to ends of the last node'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why are two counters needed?',
          answer: '`pass` counts for beginnings, `ends` for whole words.',
          choices: [
            { text: 'One for beginnings, one for whole words', why: 'In a node like `do`, both can differ, for `dog` only passes.', right: true },
            { text: 'One for inserts, one for erases', why: 'A single number goes up and down.' },
            { text: 'One would be enough', why: 'With only `pass` you cannot see how many words end here.' }
          ],
          code: [...plan.slice(0, 12)],
          added: [0, 1, 6, 7, 8, 9, 10, 11]
        },
        {
          label: '5. The decision (condition)',
          question: 'What must `erase` check first?',
          answer: 'Whether the word is there at all.',
          choices: [
            { text: 'Is there at least one copy?', why: 'Otherwise it would take $1$ off counters of other words.', right: true },
            { text: 'Is it the only word?', why: 'That does not matter.' },
            { text: 'Does its last node have children?', why: 'The nodes stay, only the counters change.' }
          ],
          code: plan,
          added: [12, 13, 14, 15]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'After an erase, a node has `pass` $0$ but is still there. Is that a problem?',
          answer: 'It is none: each count that is read there is $0$, and that is right.',
          choices: [
            { text: 'It is fine, the counts say $0$', why: 'A missing node gives $0$ as well.', right: true },
            { text: 'The answers get wrong', why: 'The answers come from the counters, not from the nodes.' },
            { text: 'The node must be removed at once', why: 'You may do so to save room, but you need not.' }
          ],
          code: plan,
          added: [7, 10]
        }
      ],
      generateSteps({ calls }) {
        const steps = [];
        let made = 0;
        const fresh = (c) => ({ id: `n${made++}`, c, child: {}, pass: 0, ends: 0 });
        const root = fresh('•');
        const out = [];
        let asks = 0;
        const push = (k, active, o) => steps.push({ items: [], graph: picture(root, active, o.hit ?? []), trays: [tray('calls', calls.map(([name, w]) => `${short[name]} ${w}`), k === null ? [] : [k]), tray('answers', [...out])], ...o, hit: undefined });
        push(null, [root.id], { say: 'Only a root at first. Below each node you will see: words that pass / words that end there.', pseudoLine: [0, 1], cppLine: [3, 4, 5, 6, 7, 10] });
        const find = (w) => [...w].reduce((node, c) => node?.child[c], root);
        const way = (w) => { const path = [root.id]; let node = root; for (const c of w) { node = node.child[c]; if (!node) break; path.push(node.id); } return path; };
        calls.forEach(([name, w], k) => {
          if (name === 'insert') {
            let node = root;
            const path = [root.id];
            [...w].forEach((c, i) => {
              const isNew = !node.child[c];
              if (isNew) node.child[c] = fresh(c);
              node = node.child[c];
              node.pass++;
              path.push(node.id);
              push(k, path, { say: `insert ${w}, letter ${c}: ${isNew ? 'make this child' : 'the child exists'}. pass is now ${node.pass}.`, pseudoLine: i ? [3, 4] : [2, 3, 4], cppLine: [...(i ? [24] : [22, 23, 24]), 25, ...(isNew ? [26] : []), 28, 29] });
            });
            node.ends++;
            push(k, path, { hit: [node.id], say: `The word ends here. ends is now ${node.ends}.`, pseudoLine: 5, cppLine: 31 });
            return;
          }
          const node = find(w);
          if (name === 'erase') {
            const there = node?.ends ?? 0;
            push(k, way(w), { say: there ? `erase ${w}: there ${there === 1 ? 'is 1 copy' : `are ${there} copies`}, so go on.` : `erase ${w}: there is no copy. Change nothing.`, pseudoLine: [12, 13], cppLine: there ? [41, 42] : [41, 42, 43] });
            if (!there) return;
            let cur = root;
            for (const c of w) { cur = cur.child[c]; cur.pass--; }
            node.ends--;
            push(k, way(w), { hit: [node.id], say: `Take 1 off pass on the whole path, and 1 off ends at the last node. It now says ${node.pass} / ${node.ends}.`, pseudoLine: [14, 15], cppLine: [45, 46, 47, 48, 50] });
            return;
          }
          const equal = name === 'countWordsEqualTo';
          const val = node ? (equal ? node.ends : node.pass) : 0;
          const other = node ? (equal ? node.pass : node.ends) : 1;
          const o = { say: `How many words are ${equal ? `equal to ${w}` : `there that start with ${w}`}? Walk along the letters.`.replace('are there that start', 'start'), pseudoLine: equal ? [6, 7] : [9, 10], cppLine: equal ? [33, 34, 13, 14] : [37, 38, 13, 14] };
          if (asks < 3) {
            asks++;
            o.ask = ask('What is the answer?', [val, node ? `The node says ${node.pass} / ${node.ends}. ${equal ? 'The second number counts the words that end here.' : 'The first number counts the words that pass here.'}` : 'The path breaks off, so there is none.', true], [other, node ? (equal ? 'These are all words that pass here.' : 'These are only the words that end here.') : 'The path breaks off.'], [val + 1, 'Look at the counters of the last node.'], [val + 2, 'Look at the counters of the last node.']);
          }
          push(k, way(w), o);
          out.push(val);
          push(k, way(w), { hit: node ? [node.id] : [], say: node ? `The last node says ${node.pass} / ${node.ends}. The answer is ${val}.` : 'A letter is missing on the way. The answer is 0.', pseudoLine: node ? (equal ? 8 : 11) : (equal ? 7 : 10), cppLine: node ? (equal ? 35 : 39) : [14, 15, equal ? 35 : 39] });
        });
        const last = calls[calls.length - 1][0] === 'countWordsEqualTo';
        push(null, [], { say: `All calls are done. The answers are ${out.join(', ')}.`, pseudoLine: last ? 8 : 11, cppLine: last ? 35 : 39, result: [...out] });
        return steps;
      }
    }
  ],
  slips: [
    'Erasing without a check. Then the counters of other words get wrong.',
    'Counting `pass` only when a new node is made.',
    'Mixing up the counters: beginnings need `pass`, whole words need `ends`.'
  ],
  quiz: [
    {
      q: 'A node says `pass` $5$, `ends` $2$. How many words go on below it?',
      choices: [
        { text: '$3$', why: 'Five come here, and two stop.', right: true },
        { text: '$5$', why: 'Two of them end at this node.' },
        { text: '$7$', why: 'The words that end here also pass here.' }
      ]
    },
    {
      q: 'The children of a node have `pass` $2$ and $1$, and its `ends` is $1$. What is its own `pass`?',
      choices: [
        { text: '$4$', why: 'Each word either ends here or goes on to one child.', right: true },
        { text: '$3$', why: 'The word that ends here is missing.' },
        { text: '$2$', why: 'The words of both children come through here.' }
      ]
    },
    {
      q: 'How long does `countWordsStartingWith("ca")` take, if $1000$ words begin like this?',
      choices: [
        { text: 'Two steps, one per letter', why: 'The number is ready at the node.', right: true },
        { text: 'About $1000$ steps', why: 'That is what the counter saves.' },
        { text: 'It depends on the longest word', why: 'You never go below the node.' }
      ]
    }
  ],
  cost: {
    time: '$O(l)$ per call',
    timeExplain: '$l$ is the length of the word. Erasing walks twice, which is still $O(l)$.',
    space: '$O(N)$',
    spaceExplain: '$N$ is the number of letters of all words that were ever put in.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/trie-implementation-and-advanced-operations',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/tries/trie-ii-count-words-erase'
  }
};
