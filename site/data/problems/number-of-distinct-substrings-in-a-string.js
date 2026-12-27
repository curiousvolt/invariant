// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure countPieces(s):',
  '  root = new node, count = 1                 // the empty piece',
  '  for each start i in s:',
  '    node = root',
  '    for each place j from i to the end of s:',
  '      if node has no child s[j]:',
  '        make this child, count = count + 1   // a new piece',
  '      node = child s[j] of node',
  '  return count'
];

// The tree as a picture. Children stand in the order of the alphabet.
const picture = (root, active = [], found = []) => {
  const nodes = [];
  const edges = [];
  const go = (node) => {
    nodes.push({ id: node.id, val: node.c });
    for (const c of Object.keys(node.child).sort()) {
      edges.push({ from: node.id, to: node.child[c].id, ...(active.includes(node.child[c].id) && active.includes(node.id) ? { tone: 'sage' } : {}) });
      go(node.child[c]);
    }
  };
  go(root);
  return { layout: 'tree', nodes, edges, active: active.slice(-1), done: active.slice(0, -1), found };
};

export default {
  slug: 'number-of-distinct-substrings-in-a-string',
  topic: 'tries',
  title: 'Number of distinct substrings in a string',
  summary: 'A piece of a text is a run of neighbouring letters. How many different pieces does `s` have? Equal pieces at different places count once. The empty piece counts as well.',
  defaultInput: { s: 'abab' },
  extraInputs: [{ s: 'aaa' }, { s: 'abc' }, { s: 'x' }],
  makeInput() {
    return { s: Array.from({ length: 3 + Math.floor(Math.random() * 3) }, () => 'abc'[Math.floor(Math.random() * 3)]).join('') };
  },
  expected({ s }) {
    const all = new Set(['']);
    for (let i = 0; i < s.length; i++) for (let j = i + 1; j <= s.length; j++) all.add(s.slice(i, j));
    return all.size;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  for (int t = 0; t < 1000; ++t) {',
    '    string s;',
    '    int n = 1 + rand() % 12;',
    '    for (int i = 0; i < n; ++i) s += char(\'a\' + rand() % 3);',
    '    set<string> all = {""};',
    '    for (int i = 0; i < n; ++i) for (int len = 1; i + len <= n; ++len) all.insert(s.substr(i, len));',
    '    if (countPieces(s) != (int)all.size()) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'How varied is a text? A text like "aaaa" has few different pieces, a mixed one has many.',
    uses: [
      { title: 'Packing files', detail: 'Pieces that come back can be stored once. The fewer different pieces, the smaller the packed file.' },
      { title: 'Comparing texts', detail: 'If all pieces of a text lie in a tree, you can look up any piece in as many steps as it has letters.' }
    ]
  },
  story: {
    title: 'Planting paths',
    text: 'You plant a tree of letters. First you walk through the whole text from its first letter and plant a node for each letter. Then you start again from the second letter, then from the third, always at the root. Often the path is there already, and then you just walk along it. Only where it ends do you plant something new. Now look at the tree: each node is one piece of the text, spelled by the path from the root. No piece can be there twice. So you only count the nodes.'
  },
  guessFirst: {
    question: 'How many different pieces does `aaa` have, with the empty one?',
    choices: ['$4$', '$7$', '$6$'],
    correctIndex: 0,
    explanation: 'The empty one, `a`, `aa` and `aaa`. Pieces at other places are equal to these.'
  },
  onlyOneNote: 'The plain way puts all pieces into a set. That is right as well, but each piece must be copied letter by letter, which adds one more loop.',
  approaches: [
    {
      id: 'count-the-nodes',
      name: 'Count the nodes of a trie',
      wasteful: null,
      idea: 'Each piece is the beginning of some ending of the text. Put all endings into a trie. Each new node is a new piece.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <string>',
        'using namespace std;',
        '',
        'struct Node {',
        '    Node* child[26] = {};',
        '};',
        '',
        'int countPieces(string s) {',
        '    Node* root = new Node();',
        '    int n = s.size();',
        '    int count = 1;',
        '    for (int i = 0; i < n; i++) {',
        '        Node* node = root;',
        '        for (int j = i; j < n; j++) {',
        '            if (!node->child[s[j] - \'a\']) {',
        '                node->child[s[j] - \'a\'] = new Node();',
        '                count++;',
        '            }',
        '            node = node->child[s[j] - \'a\'];',
        '        }',
        '    }',
        '    return count;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does a node of the trie stand for?',
          answer: 'For one piece: the letters on the path from the root to it.',
          choices: [
            { text: 'One piece of the text', why: 'Different nodes spell different pieces.', right: true },
            { text: 'One place in the text', why: 'Equal pieces at different places share a node.' },
            { text: 'One letter of the alphabet', why: 'The same letter can be on many nodes.' }
          ],
          code: ['put all pieces into a tree of letters and count its nodes'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which paths do you have to put in?',
          answer: 'One for each start: from there to the end of the text.',
          choices: [
            { text: 'One path per start, up to the end of the text', why: 'On the way you pass all pieces with this start.', right: true },
            { text: 'One path per piece', why: 'Most of them are the beginning of a longer one, so this would be extra work.' },
            { text: 'Only the whole text', why: 'Then pieces that start later are missing.' }
          ],
          code: ['for each start i:', '  walk from the root along s[i], s[i + 1], ... to the end'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What does it mean if a child is missing?',
          answer: 'This piece has not come up before.',
          choices: [
            { text: 'A new piece: make the node and count it', why: 'Each node is counted at the moment it is made.', right: true },
            { text: 'The text is at its end', why: 'The end of the text ends the loop.' },
            { text: 'Start again at the root', why: 'You go on from the new node.' }
          ],
          code: ['for each start i:', '  node = root', '  for each place j from i to the end:', '    if node has no child s[j]: make it, count it', '    node = child s[j] of node'],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you need besides the tree?',
          answer: 'The place in the tree where you are, and the count.',
          choices: [
            { text: '`node` and `count`', why: 'The tree itself remembers which pieces were there.', right: true },
            { text: 'A set of all pieces', why: 'The tree does this job.' },
            { text: 'The length of each piece', why: 'Only their number is asked for.' }
          ],
          code: [plan[0], '  root = new node, count', ...plan.slice(2, 8), plan[8]],
          added: [0, 1, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'The child is there already. What do you do?',
          answer: 'Go there and count nothing.',
          choices: [
            { text: 'Go on without counting', why: 'This piece was counted when its node was made.', right: true },
            { text: 'Stop with this start', why: 'A longer piece may still be new.' },
            { text: 'Count it again', why: 'Equal pieces count once.' }
          ],
          code: [plan[0], '  root = new node, count', ...plan.slice(2)],
          added: [5, 6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why does `count` start at $1$?',
          answer: 'The root stands for the empty piece.',
          choices: [
            { text: 'For the empty piece', why: 'The root is a node, too, and no letter leads to it.', right: true },
            { text: 'For the whole text', why: 'It gets a node of its own.' },
            { text: 'So that the answer is never $0$', why: 'It is about the empty piece.' }
          ],
          code: plan,
          added: [1]
        }
      ],
      generateSteps({ s }) {
        const steps = [];
        const n = s.length;
        let made = 0;
        const fresh = (c) => ({ id: `n${made++}`, c, child: {} });
        const root = fresh('•');
        let count = 1;
        const items = [...s].map((val, id) => ({ id, val }));
        const push = (active, o) => steps.push({ items, graph: picture(root, active, o.hit ?? []), vars: { count }, ...o, hit: undefined });
        push([root.id], { say: 'The tree has only a root. It stands for the empty piece, so count is 1.', pseudoLine: 1, cppLine: [8, 10] });
        let asks = 0;
        for (let i = 0; i < n; i++) {
          let node = root;
          const path = [root.id];
          let probe = root;
          let fit = 0;
          while (i + fit < n && probe.child[s[i + fit]]) { probe = probe.child[s[i + fit]]; fit++; }
          const news = n - i - fit;
          const o = { range: [i, n - 1], pointers: { i }, say: `Start ${i}: walk from the root along "${s.slice(i)}".`, pseudoLine: [2, 3], cppLine: [11, 12] };
          if (asks < 2 && (i > 0 || n === 1)) {
            asks++;
            o.ask = ask('How many new nodes will this path make?', [news, fit ? `"${s.slice(i, i + fit)}" is in the tree already, and ${news ? 'the rest is new' : 'that is all of it'}.` : 'The tree has no path that starts with this letter, so each letter is new.', true], [n - i, 'Part of the path is there already.'], [fit, 'These are the nodes that exist.'], [news + 1, 'Follow the path in the tree.'], [news + 2, 'Follow the path in the tree.']);
          }
          push(path, o);
          for (let j = i; j < n; j++) {
            const isNew = !node.child[s[j]];
            if (isNew) { node.child[s[j]] = fresh(s[j]); count++; }
            node = node.child[s[j]];
            path.push(node.id);
            push(path, { range: [i, j], pointers: { i, j }, hit: isNew ? [node.id] : [], say: isNew ? `"${s.slice(i, j + 1)}" is new. Make the node. count is ${count}.` : `"${s.slice(i, j + 1)}" is there already. Go down.`, pseudoLine: isNew ? [4, 5, 6, 7] : [4, 5, 7], cppLine: isNew ? [13, 14, 15, 16, 18] : [13, 14, 18] });
          }
        }
        push([], { say: `The tree has ${count} nodes, with the root. So there are ${count} different pieces.`, pseudoLine: 8, cppLine: 21, result: count });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting the empty piece, or counting it twice.',
    'Stopping when a node exists already. The longer pieces behind it may be new.',
    'Counting $n(n + 1) / 2$ pieces. That is right only if all of them differ.'
  ],
  quiz: [
    {
      q: 'All $n$ letters are different. How many pieces are there, with the empty one?',
      choices: [
        { text: '$n(n + 1) / 2 + 1$', why: 'One for each pair of start and end, and the empty one.', right: true },
        { text: '$2^n$', why: 'So many choices of letters there are if gaps are allowed.' },
        { text: '$n + 1$', why: 'That is right if all letters are equal.' }
      ]
    },
    {
      q: 'Why is it enough to put in only the endings of the text?',
      choices: [
        { text: 'Each piece is the beginning of some ending', why: 'So its node lies on the path of that ending.', right: true },
        { text: 'Pieces in the middle do not count', why: 'They count and are found on the way.' },
        { text: 'The endings are the longest pieces', why: 'What matters is that all pieces lie on their paths.' }
      ]
    },
    {
      q: 'What is the weak point of this way for a text with $100\\,000$ letters?',
      choices: [
        { text: 'The tree can get billions of nodes', why: 'There can be about $n^2 / 2$ different pieces.', right: true },
        { text: 'It gives a wrong count', why: 'The count is right, if there is enough room.' },
        { text: 'It cannot handle equal letters', why: 'Equal letters make the tree smaller.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^2)$',
    timeExplain: 'For each start you walk to the end of the text, one step per letter.',
    space: '$O(n^2)$',
    spaceExplain: 'One node for each different piece, and each node has $26$ places.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/number-of-distinct-substrings-in-a-string',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/number-of-distinct-substrings-in-a-string'
  }
};
