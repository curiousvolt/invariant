// One labelled row under the stage.
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

// Nodes stand on an oval, so no edge runs through a third node.
const spot = (i, n) => ({ x: Math.round(50 - 46 * Math.cos((2 * Math.PI * i) / n)), y: Math.round(50 - 46 * Math.sin((2 * Math.PI * i) / n)) });

const draw = (adj, { tags = [], ...extra } = {}) => ({
  layout: 'free',
  directed: true,
  nodes: adj.map((_, i) => ({ id: `v${i}`, val: i, tag: tags[i] === undefined ? '' : String(tags[i]), ...spot(i, adj.length) })),
  edges: adj.flatMap((row, i) => row.filter((j) => j !== i).map((j) => ({ from: `v${i}`, to: `v${j}` }))),
  ...extra
});

export default {
  slug: 'alient-dictionary',
  topic: 'graphs',
  title: 'Alien Dictionary',
  summary: 'A strange language uses the first $k$ letters `a`, `b`, `c`, … in an unknown order. You get a list of words that is sorted by that order. Find an order of the letters that fits. (If several fit, take the smallest letter whenever you can choose.)',
  defaultInput: { words: ['baa', 'abcd', 'abca', 'cab', 'cad'], k: 4 },
  extraInputs: [{ words: ['caa', 'aaa', 'aab'], k: 3 }, { words: ['a'], k: 1 }, { words: ['ab', 'abc'], k: 3 }],
  makeInput() {
    const k = 4;
    const order = [...'abcd'].sort(() => Math.random() - 0.5).join('');
    const words = Array.from({ length: 5 }, () => Array.from({ length: 1 + Math.floor(Math.random() * 3) }, () => 'abcd'[Math.floor(Math.random() * k)]).join(''));
    const key = (w) => [...w].map((x) => order.indexOf(x)).join('');
    words.sort((x, y) => (key(x) < key(y) ? -1 : 1));
    return { words, k };
  },
  expected({ words, k }) {
    const abc = [...'abcdefgh'.slice(0, k)];
    const orders = (left) => (left.length ? left.flatMap((x) => orders(left.filter((y) => y !== x)).map((rest) => x + rest)) : ['']);
    const key = (w, o) => [...w].map((x) => o.indexOf(x)).join('');
    return orders(abc).find((o) => words.every((w, i) => !i || key(words[i - 1], o) <= key(w, o)));
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 400; ++t) {',
    '    int k = 1 + rand() % 6;',
    '    string o;',
    '    for (int i = 0; i < k; ++i) o += char(\'a\' + i);',
    '    for (int i = k - 1; i > 0; --i) swap(o[i], o[rand() % (i + 1)]);',
    '    auto fits = [&](const vector<string>& w, const string& ord) {',
    '      auto key = [&](const string& s) { string r; for (char c : s) r += char(\'0\' + ord.find(c)); return r; };',
    '      for (size_t i = 1; i < w.size(); ++i) if (key(w[i]) < key(w[i - 1])) return false;',
    '      return true;',
    '    };',
    '    vector<string> w(1 + rand() % 7);',
    '    for (auto& s : w) for (int i = 0, m = 1 + rand() % 4; i < m; ++i) s += char(\'a\' + rand() % k);',
    '    sort(w.begin(), w.end(), [&](const string& x, const string& y) {',
    '      return lexicographical_compare(x.begin(), x.end(), y.begin(), y.end(), [&](char p, char q) { return o.find(p) < o.find(q); });',
    '    });',
    '    string want;',
    '    for (int i = 0; i < k; ++i) want += char(\'a\' + i);',
    '    while (!fits(w, want)) next_permutation(want.begin(), want.end());',
    '    if (letterOrder(w, k) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You find a dictionary in a language you do not know. The words are sorted. What does that tell you about the alphabet?',
    uses: [
      { title: 'Order from examples', detail: 'From "this came before that" you work out a complete order.' },
      { title: 'Steps with conditions', detail: 'The same method orders tasks when some must be done before others.' }
    ]
  },
  story: {
    title: 'One pair, one clue',
    text: 'Take two words that stand next to each other. They are equal at first, and then comes the first place where they differ. That place alone decided their order, so its two letters tell you: this letter comes before that one. All later letters say nothing. Collect these clues as arrows between letters. Then an order that respects every arrow is what you are looking for.'
  },
  guessFirst: {
    question: 'The words `abcd` and `abca` stand next to each other in this order. What do you learn?',
    choices: ['`a` comes before `b`', '`d` comes before `a`', '`a` comes before `d`'],
    correctIndex: 1,
    explanation: 'They first differ in the last place, where `d` stands in the earlier word.'
  },
  onlyOneNote: 'Following the arrows deep first and reading the order backwards works as well. The new idea here is how the arrows are found, so one way is enough.',
  approaches: [
    {
      id: 'clues-to-order',
      name: 'Turn neighbours into arrows',
      wasteful: null,
      idea: 'Compare each word with the next one, and draw an arrow at the first difference. Then keep taking the smallest letter that has no arrow pointing at it from a letter that is still left.',
      hasCallStack: false,
      pseudo: [
        'procedure letterOrder(words, k):',
        '  after = k empty lists',
        '  need = k zeros',
        '  for i from 0 to number of words - 2:',
        '    j = 0',
        '    while j is inside both words and words[i][j] == words[i + 1][j]:',
        '      j = j + 1',
        '    if j is inside both words:',
        '      put words[i + 1][j] into the list after words[i][j]',
        '      need of words[i + 1][j] goes up by 1',
        '  order = empty text',
        '  ready = the letters with need 0',
        '  while ready is not empty:',
        '    x = smallest letter in ready, taken out',
        '    append x to order',
        '    for each letter y after x:',
        '      need of y goes down by 1',
        '      if need of y == 0:',
        '        put y into ready',
        '  return order'
      ],
      cpp: [
        '#include <queue>',
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'string letterOrder(const vector<string>& words, int k) {',
        '    vector<vector<int>> after(k);',
        '    vector<int> need(k, 0);',
        '    int last = (int)words.size() - 1;',
        '    for (int i = 0; i < last; i++) {',
        '        const string& a = words[i];',
        '        const string& b = words[i + 1];',
        '        size_t j = 0;',
        '        while (j < a.size() && j < b.size() && a[j] == b[j]) {',
        '            j++;',
        '        }',
        '        if (j < a.size() && j < b.size()) {',
        '            after[a[j] - \'a\'].push_back(b[j] - \'a\');',
        '            need[b[j] - \'a\']++;',
        '        }',
        '    }',
        '    string order;',
        '    priority_queue<int, vector<int>, greater<int>> ready;',
        '    for (int x = 0; x < k; x++) {',
        '        if (need[x] == 0) {',
        '            ready.push(x);',
        '        }',
        '    }',
        '    while (!ready.empty()) {',
        '        int x = ready.top();',
        '        ready.pop();',
        '        order += char(\'a\' + x);',
        '        for (int y : after[x]) {',
        '            need[y]--;',
        '            if (need[y] == 0) {',
        '                ready.push(y);',
        '            }',
        '        }',
        '    }',
        '    return order;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What can two neighbouring words tell you?',
          answer: 'One clue: which of two letters comes first.',
          choices: [
            { text: 'Which of two letters comes first', why: 'It is found at the first place where the words differ.', right: true },
            { text: 'The order of all letters in them', why: 'Only one place decided the order of the words.' },
            { text: 'Which word is longer', why: 'The length matters only if one word begins with the other.' }
          ],
          code: ['first difference between two neighbours = one clue "x before y"', 'find an order that fits all clues'],
          added: [0, 1]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which two parts does the work have?',
          answer: 'Collect the clues, then take the letters one at a time.',
          choices: [
            { text: 'First draw all arrows, then build the order', why: 'The order needs all clues.', right: true },
            { text: 'Try all orders and test each', why: 'For $26$ letters there are far too many.' },
            { text: 'Sort the letters of all words', why: 'How to sort them is what you do not know yet.' }
          ],
          code: ['for each pair of neighbouring words: draw an arrow at the first difference', 'while letters are left: take one that no arrow from a remaining letter points at'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Which letter may come next in the order?',
          answer: 'One whose earlier letters have all been taken.',
          choices: [
            { text: 'A letter with no arrow left that points at it', why: 'Nothing has to come before it any more.', right: true },
            { text: 'The letter with the most arrows going out', why: 'It may still have to wait for another one.' },
            { text: 'The first letter of the next word', why: 'Words may begin with late letters.' }
          ],
          code: ['for each pair of neighbouring words: draw an arrow at the first difference', 'while a letter is ready:', '  take it, append it to the order', '  remove its arrows; a letter that has none left is ready'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store about each letter?',
          answer: 'Which letters come after it, and how many still have to come before it.',
          choices: [
            { text: '`after` and `need`', why: 'When `need` falls to $0$, the letter is ready.', right: true },
            { text: 'The words it occurs in', why: 'The words are not needed once the arrows are drawn.' },
            { text: 'Its final place', why: 'That is found only at the end.' }
          ],
          code: ['procedure letterOrder(words, k):', '  after = k empty lists', '  need = k zeros', 'for each pair of neighbouring words: draw an arrow at the first difference', '  order = empty text', '  ready = the letters with need 0', '  while ready is not empty:', '    x = smallest letter in ready, taken out', '    remove the arrows of x; a letter with need 0 becomes ready'],
          added: [0, 1, 2, 4, 5, 6, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'You compare `cab` and `cad`. What arrow do you draw?',
          answer: 'From `b` to `d`, and nothing else.',
          choices: [
            { text: '`b` before `d`', why: 'The first two letters are equal, the third decides.', right: true },
            { text: '`c` before `a`', why: 'These two stand in one word. Inside a word there is no order.' },
            { text: '`a` before `d`', why: '`a` stands before `d` in the second word, which says nothing.' }
          ],
          code: ['procedure letterOrder(words, k):', '  after = k empty lists', '  need = k zeros', '  for i from 0 to number of words - 2:', '    j = 0', '    while j is inside both words and words[i][j] == words[i + 1][j]:', '      j = j + 1', '    if j is inside both words:', '      put words[i + 1][j] into the list after words[i][j]', '      need of words[i + 1][j] goes up by 1', '  order = empty text', '  ready = the letters with need 0', '  while ready is not empty:', '    x = smallest letter in ready, taken out', '    append x to order', '    for each letter y after x:', '      need of y goes down by 1', '      if need of y == 0:', '        put y into ready', '  return order'],
          added: [3, 4, 5, 6, 7, 8, 9, 14, 15, 16, 17, 18, 19]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'You compare `ab` and `abc`. What arrow do you draw?',
          answer: 'None. One word is the beginning of the other.',
          choices: [
            { text: 'None', why: 'There is no place where both have a letter and differ.', right: true },
            { text: '`b` before `c`', why: '`c` has no partner in the first word.' },
            { text: '`a` before `c`', why: 'There is no difference to read.' }
          ],
          code: ['procedure letterOrder(words, k):', '  after = k empty lists', '  need = k zeros', '  for i from 0 to number of words - 2:', '    j = 0', '    while j is inside both words and words[i][j] == words[i + 1][j]:', '      j = j + 1', '    if j is inside both words:', '      put words[i + 1][j] into the list after words[i][j]', '      need of words[i + 1][j] goes up by 1', '  order = empty text', '  ready = the letters with need 0', '  while ready is not empty:', '    x = smallest letter in ready, taken out', '    append x to order', '    for each letter y after x:', '      need of y goes down by 1', '      if need of y == 0:', '        put y into ready', '  return order'],
          added: [5, 7]
        }
      ],
      generateSteps({ words, k }) {
        const abc = [...'abcdefgh'].slice(0, k);
        const after = Array.from({ length: k }, () => []);
        const need = Array(k).fill(0);
        const steps = [];
        const taken = [];
        let asks = 0;
        const push = (hot, o, two = []) => {
          const g = draw(after, { tags: need, active: hot.map((i) => `v${i}`), done: taken.map((i) => `v${i}`) });
          g.nodes.forEach((v, i) => (v.val = abc[i]));
          steps.push({ items: [], graph: g, trays: [tray('words', two.length ? two : words), tray('order', taken.map((i) => abc[i]))], vars: { taken: taken.length }, ...o });
        };
        push([], { say: 'Each letter is a node. Under it stands how many clues say that another letter comes before it.', pseudoLine: [1, 2], cppLine: [6, 7] });
        for (let i = 0; i + 1 < words.length; i++) {
          const [a, b] = [words[i], words[i + 1]];
          let j = 0;
          while (j < a.length && j < b.length && a[j] === b[j]) j++;
          const both = j < a.length && j < b.length;
          const o = { say: `Compare ${a} with ${b}.`, pseudoLine: [3, 4, 5, 6], cppLine: [8, 9, 10, 11, 12, 13, 14] };
          if (asks < 2) {
            asks++;
            o.ask = both
              ? ask(`${a} stands before ${b}. What is the clue?`, [`${a[j]} comes before ${b[j]}`, 'This is the first place where they differ.', true], [`${b[j]} comes before ${a[j]}`, 'The earlier word has the earlier letter.'], ['There is no clue', 'They do differ in a place that both have.'])
              : ask(`${a} stands before ${b}. What is the clue?`, ['There is no clue', a === b ? 'The words are equal.' : 'One word is the beginning of the other.', true], [`${a[0]} comes before ${b.at(-1) === a[0] ? 'all others' : b.at(-1)}`, 'Only a place where both have different letters gives a clue.'], ['The longer word has later letters', 'The length says nothing about letters.']);
          }
          push([], o, [a, b]);
          if (both) {
            const [x, y] = [abc.indexOf(a[j]), abc.indexOf(b[j])];
            after[x].push(y);
            need[y]++;
            push([x, y], { say: `The first difference: ${a[j]} comes before ${b[j]}. Draw an arrow.`, pseudoLine: [7, 8, 9], cppLine: [16, 17, 18] }, [a, b]);
          }
        }
        let ready = need.map((_, i) => i).filter((i) => !need[i]);
        push(ready, { say: `${ready.length === 1 ? 'Only' : 'The letters'} ${ready.map((i) => abc[i]).join(', ')} ${ready.length === 1 ? 'has' : 'have'} nothing to wait for.`, pseudoLine: [10, 11], cppLine: [21, 22, 23, 24, 25] });
        while (ready.length) {
          ready.sort((p, q) => p - q);
          const x = ready.shift();
          taken.push(x);
          push([x], { say: `Take ${abc[x]} and append it to the order.`, pseudoLine: [12, 13, 14], cppLine: [28, 29, 30, 31] });
          const fresh = [];
          for (const y of after[x]) if (!--need[y]) fresh.push(y);
          ready.push(...fresh);
          if (after[x].length) push([...new Set(after[x])], { say: fresh.length ? `Now ${fresh.map((i) => abc[i]).join(' and ')} ${fresh.length === 1 ? 'has' : 'have'} nothing left to wait for.` : `Letters after ${abc[x]} still wait for others.`, pseudoLine: [15, 16, 17, 18], cppLine: [32, 33, 34, 35] });
        }
        const order = taken.map((i) => abc[i]).join('');
        push([], { say: `All clues fit the order ${order}.`, pseudoLine: 19, cppLine: 39, result: order });
        return steps;
      }
    }
  ],
  slips: [
    'Reading more than one clue from a pair of words. After the first difference, nothing counts.',
    'Comparing letters inside one word.',
    'Forgetting letters without any clue. They still belong to the order.'
  ],
  quiz: [
    {
      q: 'The words are `ba`, `bc`, `ac`. Which clues do you get?',
      choices: [
        { text: '`a` before `c`, and `b` before `a`', why: 'From the first pair and from the second pair.', right: true },
        { text: '`b` before `a`, and `a` before `b`', why: 'That could never be fulfilled.' },
        { text: '`b` before `c` only', why: 'This follows from the two clues, but it is not one of them.' }
      ]
    },
    {
      q: 'Why is it enough to compare neighbours in the list?',
      choices: [
        { text: 'If each word fits the next one, the whole list is in order', why: 'Other pairs add nothing new.', right: true },
        { text: 'Other pairs have no difference', why: 'They do, but their clues follow from the others.' },
        { text: 'The list is always short', why: 'It can have any length.' }
      ]
    },
    {
      q: 'The arrows form a circle. What does that mean?',
      choices: [
        { text: 'No alphabet fits the list', why: 'Each letter in the circle would have to come before itself.', right: true },
        { text: 'Any order fits', why: 'None can fulfil all arrows.' },
        { text: 'The words are too short', why: 'The length has nothing to do with it.' }
      ]
    }
  ],
  cost: {
    time: '$O(S + k \\log k)$',
    timeExplain: '$S$ is the length of all words together. Each letter is put into and taken out of the heap once.',
    space: '$O(k + w)$',
    spaceExplain: 'One counter for each letter and at most one arrow for each of the $w$ words.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/alient-dictionary',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/alien-dictionary'
  }
};
