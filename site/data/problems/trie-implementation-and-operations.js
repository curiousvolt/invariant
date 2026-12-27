// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

const plan = [
  'each node has: a child for each letter (or nothing), and a mark "a word ends here"',
  'root = new node',
  'procedure insert(word):',
  '  node = root',
  '  for each letter c of word:',
  '    if node has no child c: make one',
  '    node = child c of node',
  '  mark node as the end of a word',
  'procedure walk(text):',
  '  node = root',
  '  for each letter c of text:',
  '    if node has no child c: return nothing',
  '    node = child c of node',
  '  return node',
  'procedure search(word):',
  '  node = walk(word)',
  '  return node is there and a word ends here',
  'procedure startsWith(prefix):',
  '  return walk(prefix) found a node'
];

// The tree as a picture. Children stand in the order of the alphabet.
const picture = (root, active = [], found = []) => {
  const nodes = [];
  const edges = [];
  const go = (node) => {
    nodes.push({ id: node.id, val: node.c, ...(node.end ? { tag: 'end' } : {}) });
    for (const c of Object.keys(node.child).sort()) {
      edges.push({ from: node.id, to: node.child[c].id, ...(active.includes(node.child[c].id) && active.includes(node.id) ? { tone: 'sage' } : {}) });
      go(node.child[c]);
    }
  };
  go(root);
  return { layout: 'tree', nodes, edges, active: active.slice(-1), done: active.slice(0, -1), found };
};

export default {
  slug: 'trie-implementation-and-operations',
  topic: 'tries',
  title: 'Trie Implementation and Operations',
  summary: 'Build a store for words. `insert(word)` puts a word in. `search(word)` tells whether exactly this word was put in. `startsWith(prefix)` tells whether some word begins with these letters. The answers are $1$ for yes and $0$ for no.',
  defaultInput: { calls: [['insert', 'car'], ['insert', 'cat'], ['search', 'ca'], ['startsWith', 'ca'], ['insert', 'do'], ['search', 'dot']] },
  extraInputs: [{ calls: [['search', 'a']] }, { calls: [['insert', 'a'], ['startsWith', 'a'], ['search', 'a']] }, { calls: [['insert', 'abc'], ['insert', 'ab'], ['search', 'ab'], ['startsWith', 'b']] }],
  makeInput() {
    const word = () => Array.from({ length: 1 + Math.floor(Math.random() * 3) }, () => 'abc'[Math.floor(Math.random() * 3)]).join('');
    const calls = [['insert', word()], ['insert', word()]];
    while (calls.length < 6) calls.push([['insert', 'search', 'startsWith'][Math.floor(Math.random() * 3)], word()]);
    return { calls: [...calls, ['search', word()]] };
  },
  expected({ calls }) {
    const words = [];
    const out = [];
    for (const [name, w] of calls) {
      if (name === 'insert') words.push(w);
      else out.push((name === 'search' ? words.includes(w) : words.some((x) => x.startsWith(w))) ? 1 : 0);
    }
    return out;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  for (int t = 0; t < 200; ++t) {',
    '    Trie mine;',
    '    set<string> ref;',
    '    for (int i = 0; i < 60; ++i) {',
    '      string w;',
    '      int n = 1 + rand() % 4;',
    '      for (int k = 0; k < n; ++k) w += "abz"[rand() % 3];',
    '      int what = rand() % 3;',
    '      if (what == 0) { mine.insert(w); ref.insert(w); }',
    '      if (what == 1 && mine.search(w) != (ref.count(w) > 0)) return 1;',
    '      if (what == 2) {',
    '        bool any = false;',
    '        for (auto& x : ref) any = any || x.compare(0, w.size(), w) == 0;',
    '        if (mine.startsWith(w) != any) return 2;',
    '      }',
    '    }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You type "ca", and the phone suggests cat, car and call. How does it find them without reading its whole list of words?',
    uses: [
      { title: 'Suggestions while typing', detail: 'All words with the same beginning hang below one node. Go there, and you have them all.' },
      { title: 'Spelling checks', detail: 'Is this a word? The answer takes only as many steps as the word has letters, however many words are stored.' }
    ]
  },
  story: {
    title: 'A path of letters',
    text: 'Think of a park where every path starts at the same gate. At each fork stand signs with letters. To store the word "cat" you follow the signs c, a, t, and where a path is missing, you build it. At the end you put up a small flag: a word ends here. The word "car" uses the same first two paths, and only the last one is new. If somebody asks for "ca", you can walk there, but you see no flag. So some word begins like this, but "ca" itself was never stored.'
  },
  guessFirst: {
    question: 'You store `cat`, `car` and `cab`. How many letters need a node?',
    choices: ['$5$', '$9$', '$3$'],
    correctIndex: 0,
    explanation: '`c` and `a` are shared by all three. Then come `t`, `r` and `b`.'
  },
  onlyOneNote: 'Instead of a place for each of the $26$ letters, each node can hold a map with only the letters it needs. That saves room and works for all signs.',
  approaches: [
    {
      id: 'tree-of-letters',
      name: 'A tree of letters',
      wasteful: null,
      idea: 'Each step down the tree is one letter. Words with the same beginning share the same path.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <string>',
        'using namespace std;',
        '',
        'struct Node {',
        '    Node* child[26] = {};',
        '    bool end = false;',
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
        '        }',
        '        node->end = true;',
        '    }',
        '    bool search(string word) {',
        '        Node* node = walk(word);',
        '        return node && node->end;',
        '    }',
        '    bool startsWith(string prefix) {',
        '        return walk(prefix) != nullptr;',
        '    }',
        '};'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do words with the same beginning share?',
          answer: 'The first part of their path in the tree.',
          choices: [
            { text: 'The first part of the path', why: 'So each beginning is stored only once.', right: true },
            { text: 'Their last node', why: 'They end at different places.' },
            { text: 'Nothing', why: 'That would be a plain list of words.' }
          ],
          code: ['store words as paths of letters from a common root'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats when you put a word in?',
          answer: 'For each letter, one step down.',
          choices: [
            { text: 'One step down per letter', why: 'After the last letter you stand at the end of the word.', right: true },
            { text: 'One look at each stored word', why: 'The other words do not matter.' },
            { text: 'One round per node', why: 'You see only the nodes on your path.' }
          ],
          code: ['insert(word):', '  start at the root', '  for each letter: go down to its child'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The child for the next letter is missing. What do you do?',
          answer: 'When you insert, make it. When you search, stop.',
          choices: [
            { text: 'Insert: make it. Search: the answer is no', why: 'A search must not change the tree.', right: true },
            { text: 'Make it in both cases', why: 'Then after a search the word\'s path would be there.' },
            { text: 'Skip the letter', why: 'Then you follow another word.' }
          ],
          code: ['insert(word):', '  start at the root', '  for each letter: make the child if it is missing, go there', 'search(word):', '  start at the root', '  for each letter: stop if the child is missing, else go there'],
          added: [2, 3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does each node need besides its children?',
          answer: 'A mark that a word ends here.',
          choices: [
            { text: 'A mark for the end of a word', why: 'Otherwise `ca` would look like a word after `cat` was stored.', right: true },
            { text: 'The whole word', why: 'The path spells it already.' },
            { text: 'Its depth', why: 'Nobody asks for it.' }
          ],
          code: [...plan.slice(0, 8), 'procedure walk(text): follow the letters, stop if a child is missing', ...plan.slice(14, 16)],
          added: [0, 1, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'What is the difference between `search` and `startsWith`?',
          answer: '`search` also looks at the mark.',
          choices: [
            { text: '`search` needs the mark at the end, `startsWith` does not', why: 'Both walk the same way.', right: true },
            { text: '`startsWith` stops earlier', why: 'Both follow all letters.' },
            { text: '`search` looks at all words', why: 'It follows only one path.' }
          ],
          code: [...plan.slice(0, 8), 'procedure walk(text): follow the letters, stop if a child is missing', ...plan.slice(14)],
          added: [11, 12, 13]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What does the tree look like before the first word?',
          answer: 'It is only the root, without a letter.',
          choices: [
            { text: 'Only the root', why: 'So each search stops at its first letter.', right: true },
            { text: 'It has $26$ children already', why: 'There are $26$ places, but they are empty.' },
            { text: 'There is nothing at all', why: 'You need a place to start.' }
          ],
          code: plan,
          added: [1, 8, 9, 10, 11, 12, 13]
        }
      ],
      generateSteps({ calls }) {
        const steps = [];
        let made = 0;
        const fresh = (c) => ({ id: `n${made++}`, c, child: {}, end: false });
        const root = fresh('•');
        const out = [];
        let asks = 0;
        const push = (k, active, o) => steps.push({ items: [], graph: picture(root, active, o.hit ?? []), trays: [tray('calls', calls.map(([name, w]) => `${name} ${w}`), k === null ? [] : [k]), tray('answers', [...out])], ...o, hit: undefined });
        push(null, [root.id], { say: 'The tree starts with only a root. It has no letter.', pseudoLine: [0, 1], cppLine: [3, 4, 5, 6, 9] });
        calls.forEach(([name, w], k) => {
          let node = root;
          const path = [root.id];
          if (name === 'insert') {
            [...w].forEach((c, i) => {
              const isNew = !node.child[c];
              if (isNew) node.child[c] = fresh(c);
              node = node.child[c];
              path.push(node.id);
              push(k, path, { say: `insert ${w}, letter ${c}: ${isNew ? 'there is no such child yet. Make one and go there.' : 'this child exists. Go there.'}`, pseudoLine: [...(i ? [4] : [2, 3, 4]), ...(isNew ? [5, 6] : [6])], cppLine: [...(i ? [23] : [21, 22, 23]), 24, ...(isNew ? [25] : []), 27] });
            });
            const before = node.end;
            node.end = true;
            push(k, path, { hit: [node.id], say: before ? `${w} was in the tree already. Its mark stays.` : `The word is done. Mark this node: a word ends here.`, pseudoLine: 7, cppLine: 29 });
            return;
          }
          let missing = false;
          let there = root;
          for (const c of w) { there = there?.child[c]; if (!there) missing = true; }
          const right = missing ? 'gone' : name === 'startsWith' || there.end ? 'yes' : 'noEnd';
          const o = { say: `${name} ${w}: start at the root and follow the letters.`, pseudoLine: name === 'search' ? [14, 15] : [17, 18], cppLine: name === 'search' ? [31, 32] : [35, 36] };
          if (asks < 3) {
            asks++;
            const answers = [
              ['yes', '1', name === 'search' ? 'All letters are there, and a word ends at the last one.' : 'All letters are there. That is enough for a beginning.'],
              ['gone', '0, a letter is missing on the way', missing ? 'The path breaks off.' : 'Follow the letters: all of them are there.'],
              ['noEnd', '0, no word ends there', name === 'search' ? 'The mark at the last node decides.' : 'A beginning needs no mark.']
            ];
            o.ask = ask(`What does ${name} ${w} return?`, ...answers.map(([id, text, why]) => (id === right ? [text, id === 'noEnd' ? 'The path exists, but there is no mark at its end.' : why, true] : [text, id === 'yes' ? (missing ? 'Follow the letters: one of them is missing.' : 'Look at the last node: there is no mark.') : why])));
          }
          push(k, path, o);
          for (const c of w) {
            const next = node.child[c];
            if (!next) {
              push(k, path, { say: `Letter ${c}: there is no such child. Stop here.`, pseudoLine: [10, 11], cppLine: [12, 13, 14] });
              break;
            }
            node = next;
            path.push(node.id);
            push(k, path, { say: `Letter ${c}: go down.`, pseudoLine: [10, 12], cppLine: [12, 13, 16] });
          }
          out.push(right === 'yes' ? 1 : 0);
          push(k, path, { hit: right === 'yes' ? [node.id] : [], say: right === 'yes' ? (name === 'search' ? `A word ends here. ${w} is in the tree: 1.` : `The path exists. Some word begins with ${w}: 1.`) : right === 'gone' ? 'The path breaks off, so the answer is 0.' : 'The path exists, but no word ends here. The answer is 0.', pseudoLine: name === 'search' ? 16 : 18, cppLine: name === 'search' ? 33 : 36 });
        });
        push(null, [], { say: `All calls are done. The answers are ${out.join(', ')}.`, pseudoLine: calls[calls.length - 1][0] === 'search' ? 16 : 18, cppLine: calls[calls.length - 1][0] === 'search' ? 33 : 36, result: [...out] });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting the mark. Then every beginning looks like a word.',
    'Making missing nodes during a search.',
    'Going on from the old node for the next word. Each word starts at the root.'
  ],
  quiz: [
    {
      q: 'A million words are stored. How many steps does a search for `tree` take?',
      choices: [
        { text: 'At most $4$', why: 'One per letter. The number of words plays no role.', right: true },
        { text: 'About $20$', why: 'That is binary search in a sorted list.' },
        { text: 'A million', why: 'You follow only one path.' }
      ]
    },
    {
      q: 'You store `do` and then `dog`. What happens to the mark at `o`?',
      choices: [
        { text: 'It stays', why: 'A word may end in the middle of a longer one.', right: true },
        { text: 'It moves to `g`', why: 'Then `do` would be lost.' },
        { text: 'It is counted twice', why: 'It is only a yes or no.' }
      ]
    },
    {
      q: 'When does a trie need the least room?',
      choices: [
        { text: 'When many words begin alike', why: 'They share the nodes of their beginning.', right: true },
        { text: 'When many words end alike', why: 'Endings are not shared: `cat` and `bat` have no node in common.' },
        { text: 'When all words have different first letters', why: 'Then nothing is shared.' }
      ]
    }
  ],
  cost: {
    time: '$O(l)$ per call',
    timeExplain: '$l$ is the length of the word. Each letter costs one step.',
    space: '$O(N)$',
    spaceExplain: '$N$ is the number of letters of all words together. Each letter makes at most one node, and each node has $26$ places.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/trie-implementation-and-operations',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/tries/trie-implementation'
  }
};
