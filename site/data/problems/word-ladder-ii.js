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
  'procedure allLadders(begin, end, words):',
  '  far = {begin: 1}, queue = [begin]',
  '  while queue is not empty:',
  '    word = take the front of queue',
  '    for each other in words that differs from word in one letter:',
  '      if other is not in far: far[other] = far[word] + 1, add other to queue',
  '  answer = empty list',
  '  if end is in far: back(end, [end])',
  '  return answer',
  '',
  'procedure back(word, chain):',
  '  if word = begin: add chain to answer, return',
  '  for each other in far that differs from word in one letter:',
  '    if far[other] = far[word] - 1: back(other, [other] + chain)'
];

export default {
  slug: 'word-ladder-ii',
  topic: 'graphs',
  title: 'Word ladder II',
  summary: 'You want to turn the word `begin` into the word `end`. In each step you change exactly one letter, and each new word must be in the list `words`. All words have the same length. Find all shortest chains. The order of the chains does not matter; here they are sorted.',
  defaultInput: { begin: 'hit', end: 'cog', words: ['hot', 'dot', 'dog', 'lot', 'log', 'cog'] },
  extraInputs: [{ begin: 'hit', end: 'cog', words: ['hot', 'dot', 'dog'] }, { begin: 'cat', end: 'car', words: ['car'] }, { begin: 'aa', end: 'bb', words: ['ab', 'ba', 'bb'] }],
  makeInput() {
    const letters = [['b', 'c'], ['a', 'o'], ['t', 'g', 'd']];
    const all = letters[0].flatMap((x) => letters[1].flatMap((y) => letters[2].map((z) => x + y + z))).sort(() => Math.random() - 0.5);
    const [begin, end] = all;
    const words = all.slice(2, 7);
    if (Math.random() < 0.85) words.push(end);
    return { begin, end, words: words.sort(() => Math.random() - 0.5) };
  },
  expected({ begin, end, words }) {
    // Grow all chains by one word at a time until some of them end at the goal.
    let chains = [[begin]];
    while (chains.length) {
      const done = chains.filter((c) => c.at(-1) === end);
      if (done.length) return done.sort((x, y) => (x.join() < y.join() ? -1 : 1));
      chains = chains.flatMap((c) => words.filter((w) => near(w, c.at(-1)) && !c.includes(w)).map((w) => [...c, w]));
    }
    return [];
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  for (int t = 0; t < 300; ++t) {',
    '    set<string> used;',
    '    vector<string> w;',
    '    while (w.size() < 8) { string s; for (int i = 0; i < 3; ++i) s += (char)(\'a\' + rand() % 3); if (used.insert(s).second) w.push_back(s); }',
    '    vector<string> list(w.begin() + (rand() % 5 ? 1 : 2), w.end());',
    '    vector<vector<string>> want, chains = {{w[0]}};',
    '    while (!chains.empty() && want.empty()) {',
    '      for (auto& c : chains) if (c.back() == w[1]) want.push_back(c);',
    '      if (!want.empty()) break;',
    '      vector<vector<string>> more;',
    '      for (auto& c : chains) for (auto& s : list) {',
    '        int d = 0;',
    '        for (int i = 0; i < 3; ++i) d += s[i] != c.back()[i];',
    '        bool old = false;',
    '        for (auto& x : c) if (x == s) old = true;',
    '        if (d == 1 && !old) { more.push_back(c); more.back().push_back(s); }',
    '      }',
    '      chains = more;',
    '    }',
    '    vector<vector<string>> got = allLadders(w[0], w[1], list);',
    '    if (set<vector<string>>(got.begin(), got.end()) != set<vector<string>>(want.begin(), want.end()) || got.size() != want.size()) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The length of the shortest chain is easy to find. But which chains are that short, and are they all?',
    uses: [
      { title: 'All best ways', detail: 'A route planner may show several ways that are equally short.' },
      { title: 'Two steps instead of one', detail: 'First measure the distances, then walk back along them. This separates a hard task into two easy ones.' }
    ]
  },
  story: {
    title: 'Numbers on the doors',
    text: 'First let the rings run out from "hit" and write on each word the number of its ring: $1$ for the start, $2$ for its neighbours, and so on. Then go to the goal and walk backwards. From a word with number $5$ you may only go to a neighbour with number $4$, then to one with $3$, until you stand at the start with number $1$. Each such way is a shortest chain, and no shortest chain is missed. Where two neighbours have the right number, the way splits.'
  },
  guessFirst: {
    question: 'Why walk back from the goal and not forward from the start?',
    choices: ['Backwards, every step surely leads to the start', 'Forward is not allowed', 'It makes the chains shorter'],
    correctIndex: 0,
    explanation: 'Forward you would also run into words that never lead to the goal.'
  },
  onlyOneNote: 'You can also keep whole chains in the queue and grow them. That is shorter to write, but it stores a great many chains that never reach the goal.',
  approaches: [
    {
      id: 'measure-then-back',
      name: 'Measure first, then walk back',
      wasteful: null,
      idea: 'Breadth-first search gives each word its distance from the start. Then walk back from the goal, always to words whose distance is one less, and collect all ways.',
      hasCallStack: true,
      pseudo: plan,
      cpp: [
        '#include <queue>',
        '#include <string>',
        '#include <unordered_map>',
        '#include <vector>',
        'using namespace std;',
        '',
        'bool oneApart(const string& a, const string& b) {',
        '    int count = 0;',
        '    for (int i = 0; i < (int)a.size(); i++) {',
        '        if (a[i] != b[i]) {',
        '            count++;',
        '        }',
        '    }',
        '    return count == 1;',
        '}',
        '',
        'void back(string word, vector<string>& chain, unordered_map<string, int>& far, vector<vector<string>>& answer) {',
        '    if (far[word] == 1) {',
        '        answer.push_back(vector<string>(chain.rbegin(), chain.rend()));',
        '        return;',
        '    }',
        '    for (auto& entry : far) {',
        '        if (entry.second == far[word] - 1 && oneApart(entry.first, word)) {',
        '            chain.push_back(entry.first);',
        '            back(entry.first, chain, far, answer);',
        '            chain.pop_back();',
        '        }',
        '    }',
        '}',
        '',
        'vector<vector<string>> allLadders(string begin, string end, vector<string> words) {',
        '    unordered_map<string, int> far;',
        '    queue<string> line;',
        '    far[begin] = 1;',
        '    line.push(begin);',
        '    while (!line.empty()) {',
        '        string word = line.front();',
        '        line.pop();',
        '        for (string& other : words) {',
        '            if (!far.count(other) && oneApart(word, other)) {',
        '                far[other] = far[word] + 1;',
        '                line.push(other);',
        '            }',
        '        }',
        '    }',
        '    vector<vector<string>> answer;',
        '    if (far.count(end)) {',
        '        vector<string> chain = {end};',
        '        back(end, chain, far, answer);',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is asked for?',
          answer: 'All chains that are as short as possible.',
          choices: [
            { text: 'Every shortest chain', why: 'There may be several with the same length.', right: true },
            { text: 'One shortest chain', why: 'All of them are wanted.' },
            { text: 'All chains', why: 'Longer ones do not count.' }
          ],
          code: ['measure all distances from begin, then collect all ways back from end'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which two parts does the work have?',
          answer: 'Measuring the distances and walking back.',
          choices: [
            { text: 'First distances, then ways', why: 'The distances tell the second part where to go.', right: true },
            { text: 'First ways, then distances', why: 'Without distances you would try far too many ways.' },
            { text: 'Only distances', why: 'They give the length, not the chains.' }
          ],
          code: ['far = distance of each word from begin', 'back(end): go to each neighbour that is one closer to begin'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You stand at a word with distance $4$ on the way back. Where may you go?',
          answer: 'To every neighbour with distance $3$.',
          choices: [
            { text: 'To each neighbour with distance $3$', why: 'Each one begins another shortest chain.', right: true },
            { text: 'To one neighbour with distance $3$', why: 'Then other chains would be missing.' },
            { text: 'To any neighbour', why: 'Then the chain would become too long.' }
          ],
          code: ['far = distance of each word from begin', '', 'procedure back(word, chain):', '  if word = begin: the chain is complete', '  for each neighbour other of word:', '    if far[other] = far[word] - 1: back(other, [other] + chain)'],
          added: [2, 3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does `far` hold?',
          answer: 'For each word reached, the length of the shortest chain to it.',
          choices: [
            { text: 'The number of its ring', why: 'It also tells which words have been reached.', right: true },
            { text: 'The word before it', why: 'There can be several of them.' },
            { text: 'The whole chain', why: 'The chains are built on the way back.' }
          ],
          code: [...plan.slice(0, 7), '  back(end, [end])', ...plan.slice(8)],
          added: [1, 2, 3, 4, 5, 6, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'When is a chain complete?',
          answer: 'When it has reached `begin`.',
          choices: [
            { text: 'At `begin`', why: 'Then it is added to the answer.', right: true },
            { text: 'When there is no neighbour left', why: 'On the way back there is always one until you are at the start.' },
            { text: 'After a fixed number of steps', why: 'It is always the same number, but you need not count.' }
          ],
          code: [...plan.slice(0, 7), '  back(end, [end])', ...plan.slice(8)],
          added: [11, 12, 13]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What if `end` was never reached?',
          answer: 'Then there is no way back, and the answer is empty.',
          choices: [
            { text: 'Return an empty list', why: '`end` has no distance.', right: true },
            { text: 'Return the longest chain found', why: 'It does not end at the goal.' },
            { text: 'Walk back all the same', why: 'You would have no number to go by.' }
          ],
          code: plan,
          added: [7]
        }
      ],
      generateSteps({ begin, end, words }) {
        const steps = [];
        const all = [...new Set([begin, ...words])];
        const far = new Map([[begin, 1]]);
        const queue = [begin];
        const answer = [];
        const stack = [];
        let asks = 0;
        const id = (w) => `v${all.indexOf(w)}`;
        const pairs = all.flatMap((a, i) => all.slice(i + 1).filter((b) => near(a, b)).map((b) => [a, b]));
        const on = (chain, a, b) => chain.some((w, i) => i && ((chain[i - 1] === a && w === b) || (chain[i - 1] === b && w === a)));
        const push = (active, chain, o) => steps.push({ items: [], graph: { layout: 'free', directed: false, nodes: all.map((w, i) => ({ id: `v${i}`, val: w, ...(far.has(w) ? { tag: `${far.get(w)}` } : {}), ...spot(i, all.length) })), edges: pairs.map(([a, b]) => ({ from: id(a), to: id(b), ...(on(chain, a, b) ? { tone: 'clay' } : {}) })), active: active.map(id), done: chain.length ? chain.filter((w) => !active.includes(w)).map(id) : [...far.keys()].filter((w) => !active.includes(w)).map(id) }, callStack: [...stack], trays: [...(stack.length || chain.length ? [] : [tray('queue', queue)]), tray('chains', answer.map((c) => c.join(' ')))], vars: { begin, end }, ...o });
        push([begin], [], { say: `First measure. ${begin} gets the number 1.`, pseudoLine: 1, cppLine: [31, 32, 33, 34] });
        while (queue.length) {
          const word = queue.shift();
          const fresh = words.filter((w) => !far.has(w) && near(w, word));
          fresh.forEach((w) => { far.set(w, far.get(word) + 1); queue.push(w); });
          push([word, ...fresh], [], { say: fresh.length ? `From ${word}: ${fresh.join(' and ')} ${fresh.length === 1 ? 'gets' : 'get'} the number ${far.get(word) + 1}.` : `From ${word} nothing new can be reached.`, pseudoLine: fresh.length ? [2, 3, 4, 5] : [2, 3, 4], cppLine: fresh.length ? [35, 36, 37, 38, 39, 40, 41] : [35, 36, 37, 38, 39] });
        }
        if (!far.has(end)) {
          push([], [], { say: `The queue is empty, and ${end} has no number.`, pseudoLine: [6, 7], cppLine: [45, 46], ask: ask('What is the answer?', ['An empty list', 'There is no chain to the goal.', true], [`The chain ${begin}, ${end}`, `${words.includes(end) ? 'They are not joined like that.' : `${end} is not in the list.`}`], ['The longest chain that was found', 'It does not end at the goal.']) });
          push([], [], { say: 'There is no chain.', pseudoLine: 8, cppLine: 50, result: [] });
          return steps;
        }
        const back = (word, chain) => {
          stack.push(`back(${word})`);
          if (word === begin) {
            answer.push(chain);
            push([word], chain, { say: `Back at the start: ${chain.join(', ')}. That is a shortest chain.`, pseudoLine: 11, cppLine: [17, 18, 19] });
            stack.pop();
            return;
          }
          const d = far.get(word);
          const prev = all.filter((w) => far.get(w) === d - 1 && near(w, word));
          const o = { say: `At ${word} with the number ${d}. Look for neighbours with the number ${d - 1}.`, pseudoLine: [10, 12, 13], cppLine: [16, 21, 22] };
          if (asks < 3 && (prev.length > 1 || asks < 1)) {
            asks++;
            const show = (list) => list.join(' and ');
            const other = all.filter((w) => w !== word && far.get(w) !== d - 1 && near(w, word));
            const away = all.filter((w) => far.get(w) === d - 1 && !near(w, word));
            o.ask = ask('Where can the way back go?', [show(prev), `One letter differs, and the number is ${d - 1}.`, true], ...(prev.length > 1 ? [[show(prev.slice(0, 1)), 'The others fit as well.']] : []), ...(other.length ? [[show([...prev, other[0]]), `${other[0]} ${far.has(other[0]) ? `has the number ${far.get(other[0])}` : 'has no number'}.`]] : []), ...(away.length ? [[show([...prev, away[0]]), `${away[0]} differs in more than one letter.`]] : []), ['To all words of the list', 'Only to neighbours that are one step closer.'], ['Nowhere', `Its number ${d} came from a neighbour with ${d - 1}.`]);
          }
          push([word], chain, o);
          for (const w of prev) {
            push([w], [w, ...chain], { say: `Go to ${w}. The chain so far: ${[w, ...chain].join(', ')}.`, pseudoLine: 13, cppLine: [22, 23, 24] });
            back(w, [w, ...chain]);
          }
          stack.pop();
        };
        push([end], [end], { say: `${end} has the number ${far.get(end)}. So each shortest chain has ${far.get(end)} words. Now walk back.`, pseudoLine: [6, 7], cppLine: [45, 46, 47, 48] });
        back(end, [end]);
        answer.sort((x, y) => (x.join() < y.join() ? -1 : 1));
        push([], [], { say: `${answer.length === 1 ? 'There is one shortest chain' : `There are ${answer.length} shortest chains`}.`, pseudoLine: 8, cppLine: 50, result: answer.map((c) => [...c]) });
        return steps;
      }
    }
  ],
  slips: [
    'Remembering only one word before each word. Then some chains are missing.',
    'Walking forward and trying everything. That runs into many dead ends.',
    'Allowing steps between words with the same number. The chain becomes too long.'
  ],
  quiz: [
    {
      q: 'Can two shortest chains share words?',
      choices: [
        { text: 'They can', why: 'They may split and meet again.', right: true },
        { text: 'They cannot', why: 'Both begin and end with the same words at least.' },
        { text: 'Only the first word', why: 'They share the last one as well.' }
      ]
    },
    {
      q: 'Why does the walk back never get stuck?',
      choices: [
        { text: 'Each number came from a neighbour with one less', why: 'So there is always at least one to go to.', right: true },
        { text: 'All words are joined', why: 'Many are not.' },
        { text: 'It can get stuck, and then it turns around', why: 'It turns around only to look for further chains.' }
      ]
    },
    {
      q: 'How many shortest chains can there be?',
      choices: [
        { text: 'Very many, for each split can double their number', why: 'So listing all of them can take long, whatever the program.', right: true },
        { text: 'At most as many as there are words', why: 'Two splits give four chains already.' },
        { text: 'At most two', why: 'Each split adds more.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^2 \\cdot l)$ plus the length of all chains',
    timeExplain: 'Each of $n$ words is compared with each other one, $l$ letters each. Then every chain has to be written down.',
    space: '$O(n)$ besides the answer',
    spaceExplain: 'The distances, the queue and one chain at a time.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/word-ladder-ii',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/word-ladder-ii'
  }
};
