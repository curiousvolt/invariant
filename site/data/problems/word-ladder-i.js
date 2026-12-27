// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });
const near = (a, b) => [...a].filter((c, i) => c !== b[i]).length === 1;
// Nodes stand on an oval, so no edge runs through a third node.
const spot = (i, n) => ({ x: Math.round(50 - 44 * Math.cos((2 * Math.PI * i) / n)), y: Math.round(50 - 44 * Math.sin((2 * Math.PI * i) / n)) });

const plan = [
  'procedure ladderLength(begin, end, words):',
  '  left = set of words',
  '  queue = [(begin, 1)], remove begin from left',
  '  while queue is not empty:',
  '    (word, steps) = take the front of queue',
  '    if word = end: return steps',
  '    for each place in word and each letter a to z:',
  '      other = word with this letter at this place',
  '      if other is in left: remove it from left, add (other, steps + 1) to queue',
  '  return 0'
];

export default {
  slug: 'word-ladder-i',
  topic: 'graphs',
  title: 'Word ladder I',
  summary: 'You want to turn the word `begin` into the word `end`. In each step you change exactly one letter, and each new word must be in the list `words`. All words have the same length. How many words does the shortest chain have, with both ends counted? If there is none, the answer is $0$.',
  defaultInput: { begin: 'hit', end: 'cog', words: ['hot', 'dot', 'dog', 'lot', 'log', 'cog'] },
  extraInputs: [{ begin: 'hit', end: 'cog', words: ['hot', 'dot', 'dog', 'lot', 'log'] }, { begin: 'cat', end: 'car', words: ['car'] }, { begin: 'a', end: 'c', words: ['a', 'b', 'c'] }],
  makeInput() {
    const letters = [['b', 'c', 'h'], ['a', 'o'], ['t', 'g', 'd']];
    const all = letters[0].flatMap((x) => letters[1].flatMap((y) => letters[2].map((z) => x + y + z))).sort(() => Math.random() - 0.5);
    const [begin, end] = all;
    const words = all.slice(2, 7);
    if (Math.random() < 0.85) words.push(end);
    return { begin, end, words: words.sort(() => Math.random() - 0.5) };
  },
  expected({ begin, end, words }) {
    if (!words.includes(end)) return 0;
    const all = [...new Set([begin, ...words])];
    const far = all.map((w) => (w === begin ? 1 : Infinity));
    for (let round = 0; round < all.length; round++) all.forEach((a, i) => all.forEach((b, j) => { if (near(a, b)) far[j] = Math.min(far[j], far[i] + 1); }));
    const d = far[all.indexOf(end)];
    return d === Infinity ? 0 : d;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 1000; ++t) {',
    '    vector<string> w;',
    '    unordered_set<string> used;',
    '    while (w.size() < 9) { string s; for (int i = 0; i < 3; ++i) s += (char)(\'a\' + rand() % 3); if (used.insert(s).second) w.push_back(s); }',
    '    string begin = w[0], end = w[1];',
    '    vector<string> list(w.begin() + (rand() % 5 ? 1 : 2), w.end());',
    '    vector<int> far(9, 100);',
    '    far[0] = 1;',
    '    for (int r = 0; r < 9; ++r) for (int i = 0; i < 9; ++i) for (int j = list.size() == 8 ? 1 : 2; j < 9; ++j) {',
    '      int d = 0;',
    '      for (int c = 0; c < 3; ++c) d += w[i][c] != w[j][c];',
    '      if (d == 1 && far[i] + 1 < far[j]) far[j] = far[i] + 1;',
    '    }',
    '    if (ladderLength(begin, end, list) != (far[1] == 100 ? 0 : far[1])) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'There are no nodes and no edges in this task. And yet it is a graph.',
    uses: [
      { title: 'Seeing the hidden graph', detail: 'Words are nodes, and one changed letter is an edge. Then "shortest chain" is a question you know.' },
      { title: 'Puzzles', detail: 'Many puzzles ask for the fewest moves. Each position is a node, each move an edge.' }
    ]
  },
  story: {
    title: 'Rings in the water',
    text: 'Throw a stone into the water at the word "hit". The first ring reaches all words that differ in one letter. The next ring reaches all words that differ from those in one letter, and so on. The ring in which the goal lies tells you how many steps you need. A word that has been reached once need not be reached again, for later rings would only come to it later. So cross it off the list.'
  },
  guessFirst: {
    question: 'Which words are one step away from "hot" in the list "dot, dog, lot, hat"?',
    choices: ['dot, lot, hat', 'dot, dog, lot', 'All of them'],
    correctIndex: 0,
    explanation: '"dog" differs from "hot" in two letters.'
  },
  onlyOneNote: 'You can also start at both ends and let the rings meet in the middle. That looks at fewer words, but the idea is the same.',
  approaches: [
    {
      id: 'rings-of-words',
      name: 'Ring by ring',
      wasteful: null,
      idea: 'Breadth-first search from `begin`. For each word, try all single changes and look each one up in the set of words that are left.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <queue>',
        '#include <string>',
        '#include <unordered_set>',
        '#include <utility>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int ladderLength(string begin, string end, vector<string> words) {',
        '    unordered_set<string> left(words.begin(), words.end());',
        '    queue<pair<string, int>> line;',
        '    line.push({begin, 1});',
        '    left.erase(begin);',
        '    while (!line.empty()) {',
        '        string word = line.front().first;',
        '        int steps = line.front().second;',
        '        line.pop();',
        '        if (word == end) {',
        '            return steps;',
        '        }',
        '        for (int i = 0; i < (int)word.size(); i++) {',
        '            string other = word;',
        '            for (int c = 0; c < 26; c++) {',
        '                other[i] = (char)(\'a\' + c);',
        '                if (left.count(other)) {',
        '                    left.erase(other);',
        '                    line.push({other, steps + 1});',
        '                }',
        '            }',
        '        }',
        '    }',
        '    return 0;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What are the nodes and the edges here?',
          answer: 'Words are nodes. Two words that differ in one letter are joined.',
          choices: [
            { text: 'Words, joined if one letter differs', why: 'A chain is then a way through the graph.', right: true },
            { text: 'Letters, joined if they are neighbours in the alphabet', why: 'Any letter may replace any other.' },
            { text: 'Words, joined if they begin with the same letter', why: 'That says nothing about the number of changes.' }
          ],
          code: ['shortest way in a graph of words'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'In which order do you visit the words?',
          answer: 'Ring by ring, the closest first.',
          choices: [
            { text: 'Closest first, with a queue', why: 'Then the first time you reach a word is the shortest way.', right: true },
            { text: 'One chain as far as it goes', why: 'It may be much longer than needed.' },
            { text: 'In the order of the list', why: 'The list has nothing to do with the distance.' }
          ],
          code: ['queue = [begin]', 'while queue is not empty:', '  word = take the front', '  add all words that are one letter away'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you find the words that are one letter away?',
          answer: 'Try each letter at each place, and look the result up.',
          choices: [
            { text: 'Change one letter, look it up in the set', why: 'With short words that is less than comparing with the whole list.', right: true },
            { text: 'Swap two letters', why: 'A step changes one letter.' },
            { text: 'Take the next word in the list', why: 'It may differ in all letters.' }
          ],
          code: ['queue = [begin]', 'while queue is not empty:', '  word = take the front', '  for each place in word and each letter a to z:', '    other = word with this letter at this place', '    if other is in the list: add it to queue'],
          added: [3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What waits in the queue?',
          answer: 'Words together with the length of their chain.',
          choices: [
            { text: 'Pairs of word and length', why: 'The next word gets one more.', right: true },
            { text: 'Whole chains', why: 'Only the length is asked for.' },
            { text: 'Only words', why: 'Then you would not know the length.' }
          ],
          code: [plan[0], '  queue = [(begin, 1)]', plan[3], plan[4], plan[6], plan[7], '      if other is in the list: add (other, steps + 1) to queue'],
          added: [0, 1, 3, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why is a word removed from `left` when it is found?',
          answer: 'So that it is visited only once.',
          choices: [
            { text: 'A later visit could not be shorter', why: 'And without it you could go in circles for ever.', right: true },
            { text: 'To save memory', why: 'It is about not coming back.' },
            { text: 'Because it is not in the chain', why: 'It may well be in it.' }
          ],
          code: plan.slice(0, 9).filter((_, i) => i !== 5),
          added: [1, 2, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What if `end` is not in the list?',
          answer: 'It is never found, the queue runs empty, and the answer is $0$.',
          choices: [
            { text: 'The answer is $0$', why: 'Each new word must be in the list, the last one too.', right: true },
            { text: 'The last step is allowed anyway', why: 'The rule holds for `end` as well.' },
            { text: 'The loop never ends', why: 'Each word enters the queue only once.' }
          ],
          code: plan,
          added: [5, 9]
        }
      ],
      generateSteps({ begin, end, words }) {
        const steps = [];
        const all = [...new Set([begin, ...words])];
        const left = new Set(words);
        const queue = [[begin, 1]];
        const got = new Map([[begin, 1]]);
        let asks = 0;
        const id = (w) => `v${all.indexOf(w)}`;
        const edges = all.flatMap((a, i) => all.slice(i + 1).filter((b) => near(a, b)).map((b) => ({ from: id(a), to: id(b) })));
        const push = (on, o) => steps.push({ items: [], graph: { layout: 'free', directed: false, nodes: all.map((w, i) => ({ id: `v${i}`, val: w, ...(got.has(w) ? { tag: `${got.get(w)}` } : {}), ...spot(i, all.length) })), edges, active: on.map(id), done: [...got.keys()].filter((w) => !on.includes(w)).map(id) }, trays: [tray('queue: word, length', queue.map(([w, s]) => `${w}, ${s}`)), tray('left', [...left])], vars: { end }, ...o });
        left.delete(begin);
        push([begin], { say: `Start with ${begin}. A chain of one word has length 1.`, pseudoLine: [1, 2], cppLine: [8, 9, 10, 11] });
        while (queue.length) {
          const [word, s] = queue.shift();
          if (word === end) {
            push([word], { say: `${word} is the goal. The shortest chain has ${s} words.`, pseudoLine: [4, 5], cppLine: [13, 14, 15, 16, 17], result: s });
            return steps;
          }
          const fresh = [];
          [...word].forEach((_, i) => { for (let c = 97; c < 123; c++) { const o = word.slice(0, i) + String.fromCharCode(c) + word.slice(i + 1); if (left.has(o) && !fresh.includes(o)) fresh.push(o); } });
          const o = { say: `Take ${word}, with length ${s}. It is not the goal.`, pseudoLine: [3, 4, 5], cppLine: [12, 13, 14, 15, 16] };
          if (asks < 3 && (asks < 1 || fresh.length !== 1)) {
            asks++;
            const show = (list) => (list.length ? list.join(' and ') : 'None');
            const old = all.filter((w) => near(w, word) && !left.has(w));
            const far = [...left].filter((w) => !near(w, word));
            o.ask = ask(`Which words that are left are one letter away from ${word}?`, [show(fresh), fresh.length ? 'Each differs in exactly one letter.' : 'All others differ in more letters, or have been visited.', true], ...(far.length ? [[show([...fresh, far[0]]), `${far[0]} differs in more than one letter.`]] : []), ...(old.length ? [[show([...fresh, old[0]]), `${old[0]} has been visited before.`]] : []), ...(fresh.length > 1 ? [[show(fresh.slice(1)), `${fresh[0]} fits, too.`]] : []), ['None', 'At least one fits.'], ['All words of the list', 'Only one letter may differ.'], [`Only ${word} itself`, 'A step changes a letter.']);
          }
          push([word], o);
          fresh.forEach((w) => { left.delete(w); queue.push([w, s + 1]); got.set(w, s + 1); });
          push([word, ...fresh], { say: fresh.length ? `Add ${fresh.join(' and ')} with length ${s + 1}, and cross ${fresh.length === 1 ? 'it' : 'them'} off the list.` : `Nothing new can be reached from ${word}.`, pseudoLine: fresh.length ? [6, 7, 8] : [6, 7], cppLine: fresh.length ? [19, 20, 21, 22, 23, 24, 25] : [19, 20, 21, 22, 23] });
        }
        push([], { say: `The queue is empty, and ${end} was not reached. The answer is 0.`, pseudoLine: 9, cppLine: 30, result: 0 });
        return steps;
      }
    }
  ],
  slips: [
    'Counting the changes instead of the words. The chain has one word more than changes.',
    'Removing a word only when it is taken from the queue. Then it may wait there several times.',
    'Forgetting that `end` must be in the list.'
  ],
  quiz: [
    {
      q: 'Words have $5$ letters. How many changed words are tried for each one?',
      choices: [
        { text: '$5 \\cdot 26 = 130$', why: 'Each letter at each place.', right: true },
        { text: '$26^5$', why: 'Only one letter is changed at a time.' },
        { text: 'As many as there are words in the list', why: 'That would be the way of comparing with each word.' }
      ]
    },
    {
      q: 'Why is the first arrival at `end` the shortest?',
      choices: [
        { text: 'The queue gives words in the order of their distance', why: 'All words with length $s$ come before those with $s + 1$.', right: true },
        { text: 'There is only one way', why: 'There can be many.' },
        { text: 'The list is sorted', why: 'It need not be.' }
      ]
    },
    {
      q: 'Is the word `begin` in the list?',
      choices: [
        { text: 'It may be or may not be', why: 'If it is, it is removed at the start, so that you do not come back.', right: true },
        { text: 'It must be', why: 'Only the new words must be in the list.' },
        { text: 'It must not be', why: 'It does no harm.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot l \\cdot 26)$ look-ups',
    timeExplain: 'For each of $n$ words, $26$ letters are tried at each of its $l$ places.',
    space: '$O(n)$',
    spaceExplain: 'The set and the queue hold each word at most once.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/word-ladder-i',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/word-ladder'
  }
};
