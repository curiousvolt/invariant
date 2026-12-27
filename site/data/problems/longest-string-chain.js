const tiles = (list) => list.map((val, id) => ({ id, val }));

// One labelled row under the stage.
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'longest-string-chain',
  topic: 'dp',
  title: 'Longest String Chain',
  summary: 'A word can follow another if you get it by putting exactly one letter in, at any place, without changing the order of the other letters. Find the longest chain of words from the list, where each word follows the one before.',
  defaultInput: { words: ['a', 'b', 'ba', 'bca', 'bda', 'bdca'] },
  extraInputs: [{ words: ['abc'] }, { words: ['ab', 'ba', 'cd'] }, { words: ['xbc', 'pcxbcf', 'xb', 'cxbc', 'pcxbc'] }],
  makeInput() {
    const words = new Set();
    let w = 'ab'[Math.floor(Math.random() * 2)];
    while (words.size < 6) {
      words.add(w);
      if (w.length > 3 || Math.random() < 0.3) w = 'abc'[Math.floor(Math.random() * 3)];
      const p = Math.floor(Math.random() * (w.length + 1));
      w = w.slice(0, p) + 'abc'[Math.floor(Math.random() * 3)] + w.slice(p);
    }
    return { words: [...words].sort(() => Math.random() - 0.5) };
  },
  expected({ words }) {
    const all = new Set(words);
    const go = (w) => 1 + Math.max(0, ...words.filter((v) => all.has(v) && v.length === w.length + 1 && [...v].some((_, i) => v.slice(0, i) + v.slice(i + 1) === w)).map(go));
    return Math.max(...words.map(go));
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <functional>',
    '#include <set>',
    'int main() {',
    '  if (longestChain({"xbc", "pcxbcf", "xb", "cxbc", "pcxbc"}) != 5) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    set<string> s;',
    '    for (int i = 0, m = 1 + rand() % 12; i < m; ++i) {',
    '      string w;',
    '      for (int j = 0, l = 1 + rand() % 4; j < l; ++j) w += char(\'a\' + rand() % 2);',
    '      s.insert(w);',
    '    }',
    '    function<int(string)> go = [&](string w) {',
    '      int b = 0;',
    '      set<string> next;',
    '      for (size_t p = 0; p <= w.size(); ++p) for (char c = \'a\'; c <= \'b\'; ++c) next.insert(w.substr(0, p) + c + w.substr(p));',
    '      for (auto& v : next) if (s.count(v)) b = max(b, go(v));',
    '      return b + 1;',
    '    };',
    '    int want = 0;',
    '    for (auto& w : s) want = max(want, go(w));',
    '    vector<string> v(s.begin(), s.end());',
    '    for (int i = (int)v.size() - 1; i > 0; --i) swap(v[i], v[rand() % (i + 1)]);',
    '    if (longestChain(v) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: '`a`, `ba`, `bda`, `bdca`: each word grows by one letter. Finding what can be put in is hard. Taking one letter out is easy.',
    uses: [
      { title: 'Word games', detail: 'Grow a word letter by letter, and every step must be a real word.' },
      { title: 'Versions of a file', detail: 'Each version differs from the last by one small addition. Which versions form the longest line?' }
    ]
  },
  story: {
    title: 'Look back, not forward',
    text: 'From a word forwards you would have to try every letter at every place. Backwards there is little to do: a word with $5$ letters has only $5$ possible words before it, one for each letter you take out. So go through the words from short to long. For each word, take out each letter once and ask whether that shorter word is in the list, and how long its chain is.'
  },
  guessFirst: {
    question: 'How many words can come directly before a word with $4$ different letters?',
    choices: ['$26$', '$4$', '$1$'],
    correctIndex: 1,
    explanation: 'Take out the first, second, third or fourth letter: four shorter words.'
  },
  onlyOneNote: 'You could also compare each word with every other word, letter by letter. Taking letters out and looking up is both shorter and faster.',
  approaches: [
    {
      id: 'take-one-out',
      name: 'Take one letter out and look it up',
      wasteful: null,
      idea: 'Go from short to long words. For each word, take out one letter at a time, look the rest up, and make the best chain one longer.',
      hasCallStack: false,
      pseudo: [
        'procedure longestChain(words):',
        '  sort words by length',
        '  chain = empty map',
        '  best = 0',
        '  for each w in words:',
        '    chain[w] = 1',
        '    for i from 0 to length of w - 1:',
        '      shorter = w without the letter at place i',
        '      if shorter is in chain:',
        '        chain[w] = max(chain[w], chain[shorter] + 1)',
        '    best = max(best, chain[w])',
        '  return best'
      ],
      cpp: [
        '#include <algorithm>',
        '#include <string>',
        '#include <unordered_map>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int longestChain(vector<string> words) {',
        '    sort(words.begin(), words.end(), [](const string& a, const string& b) { return a.size() < b.size(); });',
        '    unordered_map<string, int> chain;',
        '    int best = 0;',
        '    for (const string& w : words) {',
        '        chain[w] = 1;',
        '        for (int i = 0; i < (int)w.size(); i++) {',
        '            string shorter = w.substr(0, i) + w.substr(i + 1);',
        '            if (chain.count(shorter)) {',
        '                chain[w] = max(chain[w], chain[shorter] + 1);',
        '            }',
        '        }',
        '        best = max(best, chain[w]);',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How do you find the words that can stand before a word?',
          answer: 'Take out one letter, at each place once.',
          choices: [
            { text: 'Leave out the letter at place $0$, $1$, $2$ and so on', why: 'These are all words from which it can have grown.', right: true },
            { text: 'Take out the last letter only', why: 'The letter could have been put in anywhere.' },
            { text: 'Mix the letters and take one out', why: 'The order of the letters must stay.' }
          ],
          code: ['words before w = w with one letter taken out'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'In which order do you go through the words?',
          answer: 'From short to long.',
          choices: [
            { text: 'Sorted by length', why: 'The word before is always one letter shorter, so it is finished already.', right: true },
            { text: 'In the order of the alphabet', why: 'A shorter word could come later.' },
            { text: 'In the order of the list', why: 'The words may stand in any order there.' }
          ],
          code: ['sort the words by length', 'for each word: find the longest chain that ends with it'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What does one word do?',
          answer: 'It tries each shorter word and takes over the longest chain, plus one.',
          choices: [
            { text: 'For each letter: take it out, look the rest up, keep the best', why: 'Words that are not in the list give nothing.', right: true },
            { text: 'It adds up the chains of all shorter words', why: 'A chain runs through one of them only.' },
            { text: 'It compares itself with all words of the list', why: 'The lookup finds the right ones at once.' }
          ],
          code: ['sort the words by length', 'for each word w:', '  for each place i: shorter = w without letter i', '    if shorter is known: chain of w = max(chain of w, chain of shorter + 1)'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Where do you store the length of the chains?',
          answer: 'In a map from the word to its length.',
          choices: [
            { text: '`chain[word]`', why: 'So a shorter word is found with one lookup.', right: true },
            { text: 'In an array by the place in the list', why: 'You would have to search the place of each shorter word.' },
            { text: 'Only the best length so far', why: 'Later words need the chains of single words.' }
          ],
          code: ['procedure longestChain(words):', '  sort words by length', '  chain = empty map', '  best = 0', 'for each word: take out each letter, look up, keep the longest chain'],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'The shorter word is not in the map. What does that mean?',
          answer: 'It is not in the list, so it cannot be used.',
          choices: [
            { text: 'Skip it', why: 'Only words of the list may be in a chain.', right: true },
            { text: 'Put it in with length $1$', why: 'Then chains would run over words that do not exist.' },
            { text: 'The word `w` has no chain', why: 'It has at least length $1$, and other letters are left to try.' }
          ],
          code: ['procedure longestChain(words):', '  sort words by length', '  chain = empty map', '  best = 0', '  for each w in words:', '    chain[w] = 1', '    for i from 0 to length of w - 1:', '      shorter = w without the letter at place i', '      if shorter is in chain:', '        chain[w] = max(chain[w], chain[shorter] + 1)', '    best = max(best, chain[w])', '  return best'],
          added: [4, 5, 6, 7, 8, 9, 10, 11]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What is the smallest possible answer?',
          answer: '$1$, because a word alone is a chain.',
          choices: [
            { text: '$1$', why: 'Each word starts with `chain[w] = 1`.', right: true },
            { text: '$0$', why: 'That would need an empty list.' },
            { text: '$2$', why: 'It can be that no word follows another.' }
          ],
          code: ['procedure longestChain(words):', '  sort words by length', '  chain = empty map', '  best = 0', '  for each w in words:', '    chain[w] = 1', '    for i from 0 to length of w - 1:', '      shorter = w without the letter at place i', '      if shorter is in chain:', '        chain[w] = max(chain[w], chain[shorter] + 1)', '    best = max(best, chain[w])', '  return best'],
          added: [5, 10]
        }
      ],
      generateSteps({ words: given }) {
        const words = [...given].sort((a, b) => a.length - b.length);
        const chain = new Map();
        const steps = [];
        let best = 0;
        let asks = 0;
        const push = (o, i = [], hot = []) => steps.push({ items: tiles(words), active: i, trays: [tray('chains', [...chain].map(([w, x]) => `${w}: ${x}`), [...chain.keys()].map((w, k) => (hot.includes(w) ? k : -1)).filter((k) => k >= 0))], vars: { best }, ...o });
        push({ say: 'The words are sorted by length.', pseudoLine: 1, cppLine: 7 });
        words.forEach((w, i) => {
          const cuts = [...new Set([...w].map((_, k) => w.slice(0, k) + w.slice(k + 1)))].filter(Boolean);
          const known = cuts.filter((x) => chain.has(x));
          chain.set(w, 1);
          const len = 1 + Math.max(0, ...known.map((x) => chain.get(x)));
          const o = { say: cuts.length ? `${w} without one letter: ${cuts.join(', ')}.` : `${w} has a single letter. Nothing can come before it.`, ...(cuts.length ? { pseudoLine: [6, 7], cppLine: [12, 13] } : { pseudoLine: [4, 5], cppLine: [10, 11] }) };
          if (asks < 3 && cuts.length > 1 && (known.length || i === words.length - 2)) {
            asks++;
            o.ask = ask(`Taking one letter out of ${w} gives ${cuts.join(', ')}. ${known.length ? `Known: ${known.map((x) => `${x} with a chain of ${chain.get(x)}`).join(', ')}.` : 'None of them is known.'} How long is the chain that ends with ${w}?`, [len, known.length ? 'The best known chain and this word.' : 'It stands alone.', true], [len - 1 || 2, known.length ? 'The word itself counts too.' : 'Only words of the list count.'], [len + 1, 'Only one word is added.'], [cuts.length + 1, 'They do not all belong to one chain.'], [len + 2, 'Only one word is added.']);
          }
          push(o, [i], known);
          chain.set(w, len);
          best = Math.max(best, len);
          if (cuts.length) push({ say: known.length ? `The longest chain among them has ${len - 1}. So the chain of ${w} has ${len}.` : `None of them is in the list. ${w} is a chain of 1.`, ...(known.length ? { pseudoLine: [8, 9], cppLine: [14, 15] } : { pseudoLine: 10, cppLine: 18 }) }, [i], [w]);
        });
        push({ say: `The longest chain has ${best} ${best === 1 ? 'word' : 'words'}.`, pseudoLine: 11, cppLine: 20, result: best });
        return steps;
      }
    }
  ],
  slips: [
    'Going through the words in the order of the list, without sorting by length.',
    'Changing the order of letters. Only putting one letter in is allowed.',
    'Adding shorter words to the map that are not in the list.'
  ],
  quiz: [
    {
      q: 'Can `cab` follow `ab`?',
      choices: [
        { text: 'It can', why: 'Put `c` in at the front.', right: true },
        { text: 'It cannot', why: 'The new letter may stand at any place, also at the front.' },
        { text: 'Only if `ca` is in the list as well', why: 'One word before it is enough.' }
      ]
    },
    {
      q: 'Can `abc` follow `ca`?',
      choices: [
        { text: 'It cannot', why: 'Without `b`, `abc` gives `ac`, and the order in `ca` is different.', right: true },
        { text: 'It can', why: 'The letters are the same, but their order is not.' },
        { text: 'Only in a list sorted by the alphabet', why: 'The list order does not matter.' }
      ]
    },
    {
      q: 'Words have up to $16$ letters, and there are $1000$ of them. How many lookups are made at most?',
      choices: [
        { text: '$16\\,000$', why: 'One for each letter of each word.', right: true },
        { text: '$1\\,000\\,000$', why: 'That is comparing each word with every other.' },
        { text: '$416\\,000$', why: 'That would be trying all $26$ letters.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log n + n \\cdot L^2)$',
    timeExplain: 'Sorting by length. Then for each of the $n$ words up to $L$ shorter words, each built in $L$ steps.',
    space: '$O(n \\cdot L)$',
    spaceExplain: 'All words with their chain lengths.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/longest-string-chain',
    blog: null
  }
};
