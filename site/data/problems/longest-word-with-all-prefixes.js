// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

const plan = [
  'procedure completeWord(words):',
  '  put all words into a trie, mark the node where each one ends',
  '  best = empty word',
  '  for each word w in words:',
  '    walk along the letters of w; w is complete if every node on the way is marked',
  '    if w is complete:',
  '      if w is longer than best, or equally long and earlier in the alphabet:',
  '        best = w',
  '  return best, or "None" if it is empty'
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
  slug: 'longest-word-with-all-prefixes',
  topic: 'tries',
  title: 'Longest Word with All Prefixes',
  summary: 'A word is complete if all its beginnings are in the list, too: for `cat` these are `c`, `ca` and `cat`. Find the longest complete word. If several are equally long, take the one that comes first in the alphabet. If there is none, answer `None`.',
  defaultInput: { words: ['c', 'cat', 'ca', 'do', 'cars', 'cab'] },
  extraInputs: [{ words: ['ab', 'bc'] }, { words: ['a'] }, { words: ['b', 'a', 'ba', 'ab'] }],
  makeInput() {
    const words = new Set(['ab'[Math.floor(Math.random() * 2)]]);
    while (words.size < 5) {
      const old = [...words][Math.floor(Math.random() * words.size)];
      const more = Array.from({ length: Math.random() < 0.7 ? 1 : 2 }, () => 'abc'[Math.floor(Math.random() * 3)]).join('');
      if ((old + more).length < 5) words.add(old + more);
    }
    return { words: [...words].sort(() => Math.random() - 0.5) };
  },
  expected({ words }) {
    const good = words.filter((w) => [...w].every((_, i) => words.includes(w.slice(0, i + 1))));
    good.sort((x, y) => y.length - x.length || (x < y ? -1 : 1));
    return good[0] ?? 'None';
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 1000; ++t) {',
    '    vector<string> words;',
    '    int k = 1 + rand() % 12;',
    '    for (int i = 0; i < k; ++i) {',
    '      string w;',
    '      int n = 1 + rand() % 4;',
    '      for (int j = 0; j < n; ++j) w += char(\'a\' + rand() % 2);',
    '      words.push_back(w);',
    '    }',
    '    string best;',
    '    for (auto& w : words) {',
    '      bool all = true;',
    '      for (size_t n = 1; n <= w.size(); ++n) all = all && count(words.begin(), words.end(), w.substr(0, n));',
    '      if (all && (w.size() > best.size() || (w.size() == best.size() && w < best))) best = w;',
    '    }',
    '    if (completeWord(words) != (best.empty() ? "None" : best)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You build a word letter by letter, and after each letter it must be a real word. How far can you get?',
    uses: [
      { title: 'Word games', detail: 'Games in which you add a letter in each turn ask exactly this question.' },
      { title: 'A chain without gaps', detail: 'A folder can only exist if all folders above it exist. That is the same check.' }
    ]
  },
  story: {
    title: 'Stepping stones',
    text: 'The words are paths in a tree of letters, and where a word ends lies a stone. You want to walk along a word and set your foot down after each letter. That works only if there is a stone at every node. For `cat` you need stones at `c`, `ca` and `cat`. If one is missing, you fall into the water, no matter how nice the end of the path is. So put all stones down first. Then try each path and remember the longest one you got to the end of.'
  },
  guessFirst: {
    question: 'The list is `a`, `ab`, `abcd`. Which word is the longest complete one?',
    choices: ['`ab`', '`abcd`', '`a`'],
    correctIndex: 0,
    explanation: 'For `abcd` the beginning `abc` is missing.'
  },
  onlyOneNote: 'You can also put all words into a set and look up each beginning. That works, but cutting out and comparing the beginnings costs extra time.',
  approaches: [
    {
      id: 'marks-on-the-path',
      name: 'Check the marks on the path',
      wasteful: null,
      idea: 'Put all words into a trie. A word is complete if each node on its path is the end of a word.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'struct Node {',
        '    Node* child[26] = {};',
        '    bool end = false;',
        '};',
        '',
        'string completeWord(vector<string> words) {',
        '    Node* root = new Node();',
        '    for (string w : words) {',
        '        Node* node = root;',
        '        for (char c : w) {',
        '            if (!node->child[c - \'a\']) node->child[c - \'a\'] = new Node();',
        '            node = node->child[c - \'a\'];',
        '        }',
        '        node->end = true;',
        '    }',
        '    string best = "";',
        '    for (string w : words) {',
        '        Node* node = root;',
        '        bool complete = true;',
        '        for (char c : w) {',
        '            node = node->child[c - \'a\'];',
        '            if (!node->end) complete = false;',
        '        }',
        '        if (complete && (w.size() > best.size() || (w.size() == best.size() && w < best))) {',
        '            best = w;',
        '        }',
        '    }',
        '    return best == "" ? "None" : best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does "complete" mean on the path of a word?',
          answer: 'A word ends at each node of the path.',
          choices: [
            { text: 'Every node on the path is the end of a word', why: 'Each node stands for one beginning.', right: true },
            { text: 'The last node is the end of a word', why: 'That is true for each word of the list.' },
            { text: 'The path has no forks', why: 'Other words may turn off, this does no harm.' }
          ],
          code: ['for each word: does a word end at each node of its path?', 'keep the longest one'],
          added: [0, 1]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How often do you go through the list?',
          answer: 'Twice: first put all words in, then check each one.',
          choices: [
            { text: 'Twice', why: 'A beginning may stand later in the list than the word itself.', right: true },
            { text: 'Once', why: 'Then `ca` might be missing when `cat` is checked.' },
            { text: 'Once for each letter', why: 'The walk along the letters is inside.' }
          ],
          code: ['for each word: put it into the trie', 'for each word: check its path', 'keep the longest complete word'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What do you look at after each letter?',
          answer: 'The mark of the node you stand on.',
          choices: [
            { text: 'Is this node marked?', why: 'If not, one beginning is missing, and the word is out.', right: true },
            { text: 'Does this node have children?', why: 'Children say nothing about the word up to here.' },
            { text: 'Is there such a child?', why: 'It is there, for the word itself was put in.' }
          ],
          code: ['put all words into a trie', 'for each word w:', '  walk along its letters; it is complete if every node is marked', '  if it is complete and better than best: best = w'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you carry along in the second walk?',
          answer: 'The best complete word so far.',
          choices: [
            { text: '`best`', why: 'Compare each complete word with it.', right: true },
            { text: 'All complete words', why: 'Only the best one is asked for.' },
            { text: 'Only its length', why: 'You also need the word, for equal lengths and for the answer.' }
          ],
          code: [plan[0], plan[1], plan[2], plan[3], plan[4], '    if w is complete and better than best: best = w', '  return best'],
          added: [0, 2, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'When is a complete word better than `best`?',
          answer: 'If it is longer, or equally long and earlier in the alphabet.',
          choices: [
            { text: 'Longer, or equally long and earlier', why: 'Both rules come from the task.', right: true },
            { text: 'Earlier in the alphabet', why: 'The length comes first.' },
            { text: 'Longer or equally long', why: 'Then the last one in the list would win a tie.' }
          ],
          code: [plan[0], plan[1], plan[2], plan[3], plan[4], plan[5], plan[6], plan[7], '  return best'],
          added: [5, 6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What if no word is complete?',
          answer: '`best` is still empty. Then answer `None`.',
          choices: [
            { text: 'Answer `None`', why: 'This happens when no single letter is in the list.', right: true },
            { text: 'Answer the longest word', why: 'It has a gap in its path.' },
            { text: 'This cannot happen', why: 'Look at the list `ab`, `bc`.' }
          ],
          code: plan,
          added: [8]
        }
      ],
      generateSteps({ words }) {
        const steps = [];
        let made = 0;
        const fresh = (c) => ({ id: `n${made++}`, c, child: {}, end: false });
        const root = fresh('•');
        let best = '';
        const push = (k, active, o) => steps.push({ items: [], graph: picture(root, active, o.hit ?? []), trays: [tray('words', words, k === null ? [] : [k])], vars: { best: best || '(none)' }, ...o, hit: undefined });
        push(null, [root.id], { say: 'The tree starts with only a root.', pseudoLine: [0, 1], cppLine: [4, 5, 6, 10] });
        words.forEach((w, k) => {
          let node = root;
          const path = [root.id];
          for (const c of w) { node.child[c] = node.child[c] ?? fresh(c); node = node.child[c]; path.push(node.id); }
          node.end = true;
          push(k, path, { say: `Put ${w} in, and mark its last node.`, pseudoLine: 1, cppLine: [11, 12, 13, 14, 15, 17] });
        });
        push(null, [], { say: 'All words are in. Now check each path.', pseudoLine: [2, 3], cppLine: [19, 20] });
        let asks = 0;
        words.forEach((w, k) => {
          const path = [root];
          for (const c of w) path.push(path[path.length - 1].child[c]);
          const gap = path.findIndex((node, i) => i && !node.end);
          const complete = gap < 0;
          const better = complete && (w.length > best.length || (w.length === best.length && w < best));
          const right = !complete ? 'gap' : better ? 'take' : 'keep';
          const o = { say: `Check ${w}. ${best ? `The best word so far is ${best}.` : 'There is no best word yet.'}`, pseudoLine: [3, 4], cppLine: [20, 21, 22] };
          if (asks < 3 && (w.length > 1 || k >= words.length - 1)) {
            asks++;
            const whys = {
              gap: complete ? 'Look at the path: every node is marked.' : `The beginning ${w.slice(0, gap)} is not in the list.`,
              take: better ? (w.length > best.length ? 'Each node is marked, and it is longer than the best one.' : 'It is as long as the best one, but earlier in the alphabet.') : complete ? 'It is complete, but the best one is at least as good.' : 'Its path has a gap.',
              keep: right === 'keep' ? 'It is complete, but the best one is longer, or equally long and earlier.' : complete ? 'It beats the best word so far.' : 'It is not complete.'
            };
            o.ask = ask(`What happens with ${w}?`, ['It has a gap and is out', whys.gap, right === 'gap'], ['It becomes the best word', whys.take, right === 'take'], ['It is complete, but the best word stays', whys.keep, right === 'keep']);
          }
          push(k, [root.id], o);
          for (let i = 1; i < path.length; i++) {
            const ids = path.slice(0, i + 1).map((n) => n.id);
            if (i === gap) { push(k, ids, { say: `${w.slice(0, i)} is not marked. This beginning is missing, so ${w} is out.`, pseudoLine: 4, cppLine: [23, 24, 25] }); return; }
            push(k, ids, { say: `${w.slice(0, i)} is marked. Go on.`.replace(i === path.length - 1 ? ' Go on.' : '\n', i === path.length - 1 ? ` So ${w} is complete.` : '\n'), pseudoLine: 4, cppLine: [23, 24, 25] });
          }
          const old = best;
          if (better) best = w;
          push(k, path.map((n) => n.id), { hit: [path[path.length - 1].id], say: better ? (old ? `It beats ${old}. The best word is now ${w}.` : `It is the first complete word. The best word is ${w}.`) : `${old} stays the best word.`, pseudoLine: better ? [5, 6, 7] : [5, 6], cppLine: better ? [27, 28] : 27 });
        });
        const result = best || 'None';
        const end = best ? [...best].reduce((ids, c) => [...ids, ids[ids.length - 1].child[c]], [root]).map((n) => n.id) : [];
        push(null, end, { hit: end.slice(1), say: best ? `The longest complete word is ${best}.` : 'No word is complete. The answer is None.', pseudoLine: 8, cppLine: 31, result });
        return steps;
      }
    }
  ],
  slips: [
    'Checking a word before all words are in the trie.',
    'Looking only at the last node. It is marked for each word of the list.',
    'Taking the last one of several equally long words.'
  ],
  quiz: [
    {
      q: 'No word with a single letter is in the list. What is the answer?',
      choices: [
        { text: '`None`', why: 'Each path begins with a single letter, and this node is never marked.', right: true },
        { text: 'The shortest word', why: 'Its first letter alone is missing in the list.' },
        { text: 'The longest word', why: 'It has a gap right at the start.' }
      ]
    },
    {
      q: '`cat` is complete. What about `ca`?',
      choices: [
        { text: 'It is complete, too', why: 'All its beginnings are also beginnings of `cat`.', right: true },
        { text: 'It may have a gap', why: 'Then `cat` would have the same gap.' },
        { text: 'It is not in the list', why: '`cat` needs it, so it is there.' }
      ]
    },
    {
      q: 'How could you skip the second walk for most words?',
      choices: [
        { text: 'Go down the trie only through marked nodes', why: 'Then you see only complete words. The deepest one wins.', right: true },
        { text: 'Check only the longest word of the list', why: 'It may have a gap.' },
        { text: 'Sort the words by their last letter', why: 'The last letter plays no role.' }
      ]
    }
  ],
  cost: {
    time: '$O(N)$',
    timeExplain: '$N$ is the number of letters of all words together. Each letter is used twice.',
    space: '$O(N)$',
    spaceExplain: 'At most one node for each letter.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/longest-word-with-all-prefixes',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/stacks-and-queues/longest-word-with-all-prefixes'
  }
};
