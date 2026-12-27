// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const slow = [
  'procedure longest(s):',
  '  best = ""',
  '  for i from 0 to n - 1:',
  '    for j from i to n - 1:',
  '      low = i, high = j',
  '      while low < high and s[low] == s[high]:',
  '        low = low + 1, high = high - 1',
  '      if low >= high and j - i + 1 > length of best:',
  '        best = s from i to j',
  '  return best'
];

const fast = [
  'procedure longest(s):',
  '  from = 0, size = 0',
  '  for middle from 0 to 2n - 2:',
  '    low = middle // 2',
  '    high = low + middle mod 2',
  '    while low >= 0 and high < n and s[low] == s[high]:',
  '      low = low - 1, high = high + 1',
  '    if high - low - 1 > size:',
  '      from = low + 1, size = high - low - 1',
  '  return size letters of s starting at from'
];

export default {
  slug: 'longest-palindromic-substring',
  topic: 'strings',
  title: 'Longest Palindromic Substring',
  summary: 'A palindrome reads the same forwards and backwards. Find the longest piece of a text, without gaps, that is a palindrome. If several are equally long, take the first one.',
  defaultInput: { s: 'cabbad' },
  extraInputs: [{ s: 'a' }, { s: 'xyyx' }, { s: 'abc' }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 2);
    return { s: Array.from({ length: n }, () => 'abc'[Math.floor(Math.random() * 3)]).join('') };
  },
  expected({ s }) {
    for (let len = s.length; len > 0; len--) {
      for (let i = 0; i + len <= s.length; i++) {
        const piece = s.slice(i, i + len);
        if (piece === [...piece].reverse().join('')) return piece;
      }
    }
    return '';
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 1500; ++t) {',
    '    string s, want;',
    "    for (int i = rand() % 14; i > 0; --i) s += char('a' + rand() % 3);",
    '    int n = s.size();',
    '    for (int len = n; len > 0 && want.empty(); --len) for (int i = 0; i + len <= n && want.empty(); ++i) {',
    '      string p = s.substr(i, len), r(p.rbegin(), p.rend());',
    '      if (p == r) want = p;',
    '    }',
    '    if (longest(s) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You can test every piece from the outside. Or you start in the middle and let the palindrome grow.',
    uses: [
      { title: 'Genes', detail: 'Pieces that mirror themselves mark places where some enzymes cut.' },
      { title: 'Starting from the middle', detail: 'When something is built evenly to both sides, its middle is often the best start.' }
    ]
  },
  story: {
    title: 'Drop a stone into the text',
    text: 'Every palindrome has a middle. For `level` it is the letter `v`, for `noon` it is the gap between the two `o`. Pick a middle and look at the letters on both sides. While they are equal, go one step out to the left and to the right. As soon as they differ, it cannot get longer around this middle. A text with $n$ letters has $n$ middles on letters and $n - 1$ between letters, so $2n - 1$ in all.'
  },
  guessFirst: {
    question: 'Which is the longest palindrome in `abbac`?',
    choices: ['`bb`', '`abba`', '`abbac`'],
    correctIndex: 1,
    explanation: 'Its middle is the gap between the two `b`. One step further out would leave the text.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'test-every-piece',
      name: 'Test every piece',
      wasteful: null,
      idea: 'Take every start and every end. Compare the piece from the outside to the inside, and keep the longest palindrome.',
      hasCallStack: false,
      pseudo: slow,
      cpp: [
        '#include <string>',
        'using namespace std;',
        '',
        'string longest(const string& s) {',
        '    int n = s.size();',
        '    string best;',
        '    for (int i = 0; i < n; i++) {',
        '        for (int j = i; j < n; j++) {',
        '            int low = i;',
        '            int high = j;',
        '            while (low < high && s[low] == s[high]) {',
        '                low++;',
        '                high--;',
        '            }',
        '            if (low >= high && j - i + 1 > (int)best.size()) {',
        '                best = s.substr(i, j - i + 1);',
        '            }',
        '        }',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'When is a piece a palindrome?',
          answer: 'When its first letter equals its last, its second the last but one, and so on.',
          choices: [
            { text: 'When letters at the same distance from both ends are equal', why: 'That is reading the same in both directions.', right: true },
            { text: 'When all letters are equal', why: 'That is only a special case.' },
            { text: 'When the first and the last letter are equal', why: 'The letters between them matter too.' }
          ],
          code: ['find the longest piece that reads the same both ways'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Take every start with every end.',
          choices: [
            { text: 'Every pair of ends', why: 'Each piece is fixed by where it begins and ends.', right: true },
            { text: 'Every letter once', why: 'Many pieces begin at the same letter.' },
            { text: 'Only pieces that begin at the front', why: 'The palindrome may stand anywhere.' }
          ],
          code: ['for each start i:', '  for each end j from i on: test the piece'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you test one piece?',
          answer: 'Compare the outer letters and step inwards.',
          choices: [
            { text: 'Two fingers walk towards each other', why: 'They stop at the first difference or when they meet.', right: true },
            { text: 'Count how often each letter appears', why: 'The order matters, not only the number.' },
            { text: 'Compare each letter with its neighbour', why: 'Neighbours need not be equal.' }
          ],
          code: ['for each start i:', '  for each end j from i on:', '    compare from both ends to the inside', '    keep it if it is a longer palindrome'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'The best palindrome so far.',
          choices: [
            { text: '`best`, and two fingers for the test', why: 'Only the longest is asked.', right: true },
            { text: 'All palindromes', why: 'Shorter ones are not needed.' },
            { text: 'All pieces that failed', why: 'Each piece is tested only once.' }
          ],
          code: [...slow.slice(0, 7), '      keep the piece if the fingers met and it is longer', '  return best'],
          added: [1, 4, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'A palindrome is as long as the best so far. Does it replace it?',
          answer: 'It does not, for the first one is wanted.',
          choices: [
            { text: 'Keep the old one', why: 'It begins further left.', right: true },
            { text: 'Take the new one', why: 'Then the last of equal ones would be returned.' },
            { text: 'Keep both', why: 'One answer is asked.' }
          ],
          code: slow,
          added: [7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'No two letters of the text are equal. What is returned?',
          answer: 'The first letter. A single letter is a palindrome.',
          choices: [
            { text: 'The first letter', why: 'One letter reads the same both ways.', right: true },
            { text: 'An empty text', why: 'Single letters count.' },
            { text: 'The whole text', why: 'Its ends differ.' }
          ],
          code: slow,
          added: [1, 3, 9]
        }
      ],
      generateSteps({ s }) {
        const items = [...s].map((val, id) => ({ id, val }));
        const n = s.length;
        const steps = [];
        let best = '';
        let asks = 0;
        const push = (o) => steps.push({ items, vars: { best: best || '(none)' }, ...o });
        push({ say: 'There is no palindrome yet.', pseudoLine: 1, cppLine: 5 });
        for (let i = 0; i < n; i++) {
          for (let j = i; j < n; j++) {
            let [low, high] = [i, j];
            while (low < high && s[low] === s[high]) { low++; high--; }
            const good = low >= high;
            const longer = j - i + 1 > best.length;
            const piece = s.slice(i, j + 1);
            const at = { range: [i, j], pointers: i === j ? { i } : { i, j }, compare: good ? [] : [low, high] };
            if (asks < 3 && j > i && (good || asks < 2)) {
              asks++;
              push({ say: `Test "${piece}".`, ...at, compare: [i, j], pseudoLine: [4, 5, 6], cppLine: [8, 9, 10, 11, 12],
                ask: ask(`The piece is "${piece}", and the best so far is "${best}". What do you do?`,
                  ['Keep it as the new best', good ? 'It reads the same both ways and is longer.' : `"${s[low]}" and "${s[high]}" differ.`, good && longer],
                  ['Pass it over, it is no palindrome', good ? 'It reads the same both ways.' : `"${s[low]}" and "${s[high]}" stand at mirrored places and differ.`, !good],
                  ['Pass it over, it is not longer', good && !longer ? 'It is a palindrome, but the first one of this length stays.' : longer ? `It is longer than "${best}".` : 'It is not even a palindrome.', good && !longer]) });
            }
            if (good && longer) best = piece;
            push({ say: !good ? `"${piece}": "${s[low]}" and "${s[high]}" differ.` : longer ? `"${piece}" is a palindrome and the longest so far.` : `"${piece}" is a palindrome, but not longer than "${best}".`, ...at, ...(good && longer ? { found: Array.from({ length: j - i + 1 }, (_, t) => i + t) } : {}), pseudoLine: good && longer ? [7, 8] : 7, cppLine: good && longer ? [14, 15] : 14 });
          }
        }
        if (!asks) push({ say: 'There is only one piece.', pseudoLine: 7, cppLine: 14, ask: ask('Is a single letter a palindrome?', ['It is', 'It reads the same both ways.', true], ['It is not', 'Nothing in it differs.'], ['Only if it is a vowel', 'The kind of letter does not matter.']) });
        push({ say: `The longest palindrome is "${best}".`, pseudoLine: 9, cppLine: 19, result: best });
        return steps;
      }
    },
    {
      id: 'grow-from-the-middle',
      name: 'Grow from the middle',
      wasteful: 'The same inner letters are compared again for each longer piece around them.',
      idea: 'Each palindrome has a middle, on a letter or between two. From each middle, go outwards as long as both sides are equal.',
      hasCallStack: false,
      pseudo: fast,
      cpp: [
        '#include <string>',
        'using namespace std;',
        '',
        'string longest(const string& s) {',
        '    int n = s.size();',
        '    int from = 0;',
        '    int size = 0;',
        '    for (int middle = 0; middle < 2 * n - 1; middle++) {',
        '        int low = middle / 2;',
        '        int high = low + middle % 2;',
        '        while (low >= 0 && high < n && s[low] == s[high]) {',
        '            low--;',
        '            high++;',
        '        }',
        '        if (high - low - 1 > size) {',
        '            from = low + 1;',
        '            size = high - low - 1;',
        '        }',
        '    }',
        '    return s.substr(from, size);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How does a palindrome get longer?',
          answer: 'By one equal letter on each side.',
          choices: [
            { text: 'Equal letters are added on both sides', why: 'What is inside stays a palindrome.', right: true },
            { text: 'Any letter is added on the right', why: 'Then the two ends would differ in most cases.' },
            { text: 'The middle letter is doubled', why: 'You cannot change the text.' }
          ],
          code: ['grow outwards from each middle while both sides are equal'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How many middles are there in $n$ letters?',
          answer: '$2n - 1$: each letter and each gap between two letters.',
          choices: [
            { text: '$2n - 1$', why: 'Palindromes with an even number of letters have their middle in a gap.', right: true },
            { text: '$n$', why: 'Then `noon` would never be found.' },
            { text: '$n^2$', why: 'That is about the number of pieces, not of middles.' }
          ],
          code: ['for each middle, on a letter or in a gap:', '  grow outwards'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'When do you stop growing?',
          answer: 'When the two letters differ or one side leaves the text.',
          choices: [
            { text: 'At the first difference or at an end of the text', why: 'Everything longer around this middle holds the same difference.', right: true },
            { text: 'Only at an end of the text', why: 'After a difference, nothing longer can work.' },
            { text: 'As soon as it is longer than the best', why: 'It may grow even further.' }
          ],
          code: ['for each middle, on a letter or in a gap:', '  while both letters exist and are equal: one step out', '  keep it if it is longer than the best'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store about the best piece?',
          answer: 'Where it begins and how long it is.',
          choices: [
            { text: '`from` and `size`', why: 'The letters themselves are cut out only once, at the end.', right: true },
            { text: 'Only its middle', why: 'Its length would be missing.' },
            { text: 'A copy of each longer piece', why: 'Copying letters each time costs more than two numbers.' }
          ],
          code: [...fast.slice(0, 7), '    keep it if it is longer than size', '  return the best piece'],
          added: [1, 3, 4, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'The loop has stopped with `low` and `high`. How long is the palindrome?',
          answer: '`high - low - 1`, for both letters are just outside.',
          choices: [
            { text: '`high - low - 1`', why: 'The two fingers stand one step too far out.', right: true },
            { text: '`high - low + 1`', why: 'That would count both outer letters.' },
            { text: '`high - low`', why: 'That would count one of them.' }
          ],
          code: fast,
          added: [7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'A middle in a gap, and the two letters differ at once. What length comes out?',
          answer: '$0$, so nothing is kept.',
          choices: [
            { text: '$0$', why: '`high - low - 1` is $1 - 1$.', right: true },
            { text: '$1$', why: 'Nothing is left between the two letters.' },
            { text: '$-1$', why: 'The two letters are neighbours, so their distance is $1$.' }
          ],
          code: fast,
          added: [1, 2, 9]
        }
      ],
      generateSteps({ s }) {
        const items = [...s].map((val, id) => ({ id, val }));
        const n = s.length;
        const steps = [];
        let [from, size, asks] = [0, 0, 0];
        const push = (o) => steps.push({ items, vars: { best: s.slice(from, from + size) || '(none)' }, ...o });
        push({ say: `${n} ${n === 1 ? 'letter' : 'letters'}, so there ${n === 1 ? 'is 1 middle' : `are ${2 * n - 1} middles`}.`, pseudoLine: 1, cppLine: [5, 6] });
        for (let middle = 0; middle < 2 * n - 1; middle++) {
          let low = Math.floor(middle / 2);
          let high = low + (middle % 2);
          push({ say: middle % 2 ? `Middle in the gap between positions ${low} and ${high}.` : `Middle on the "${s[low]}" at position ${low}.`, active: low === high ? [low] : [low, high], pseudoLine: [2, 3, 4], cppLine: [7, 8, 9] });
          while (low >= 0 && high < n && s[low] === s[high]) {
            if (low < high || n < 3) {
              const wider = low > 0 && high < n - 1 && s[low - 1] === s[high + 1];
              const o = { say: `"${s[low]}" and "${s[high]}" are equal. The palindrome is "${s.slice(low, high + 1)}".`, compare: low === high ? [low] : [low, high], range: [low, high], pseudoLine: [5, 6], cppLine: [10, 11, 12] };
              if (asks < 4) {
                asks++;
                o.ask = ask(`"${s.slice(low, high + 1)}" is a palindrome. Can it grow around the same middle?`,
                  ['It can', wider ? `Next to it stand "${s[low - 1]}" and "${s[high + 1]}".` : 'There are no two equal letters next to it.', wider],
                  ['It cannot, the letters next to it differ', !wider && low > 0 && high < n - 1 ? `"${s[low - 1]}" and "${s[high + 1]}" are different.` : wider ? 'They are equal.' : 'On one side there is no letter at all.', !wider && low > 0 && high < n - 1],
                  ['It cannot, the text ends', low === 0 || high === n - 1 ? 'It touches an end of the text.' : 'There are letters on both sides.', low === 0 || high === n - 1]);
              }
              push(o);
            }
            low--;
            high++;
          }
          const len = high - low - 1;
          if (len > size) {
            from = low + 1;
            size = len;
            push({ say: `"${s.slice(from, from + size)}" is the longest so far.`, found: Array.from({ length: size }, (_, t) => from + t), pseudoLine: [7, 8], cppLine: [14, 15, 16] });
          }
        }
        push({ say: `The longest palindrome is "${s.slice(from, from + size)}".`, found: Array.from({ length: size }, (_, t) => from + t), pseudoLine: 9, cppLine: 19, result: s.slice(from, from + size) });
        return steps;
      }
    }
  ],
  slips: [
    'Trying only middles on letters. Palindromes with an even number of letters are then missed.',
    'Counting the two letters at which the growing stopped.',
    'Looking at positions outside the text while growing.'
  ],
  quiz: [
    {
      q: 'What is the longest palindrome in `cabbage`?',
      choices: [
        { text: '`abba`', why: 'Around the gap between the two `b`.', right: true },
        { text: '`bb`', why: 'It can still grow by an `a` on each side.' },
        { text: '`cabba`', why: 'It begins with `c` and ends with `a`.' }
      ]
    },
    {
      q: 'All $n$ letters are equal. How many steps does growing from the middle take, about?',
      choices: [
        { text: 'About $n^2 / 2$', why: 'From each middle you can grow up to an end of the text.', right: true },
        { text: 'About $n$', why: 'Many middles grow far in this text.' },
        { text: 'About $n^3$', why: 'That is the cost of testing every piece from outside.' }
      ]
    },
    {
      q: 'Middle number $5$ is counted from $0$. Where is it?',
      choices: [
        { text: 'In the gap between positions $2$ and $3$', why: '$5 // 2 = 2$, and the rest $1$ means a gap.', right: true },
        { text: 'On position $5$', why: 'Every second middle is a gap, so letters come at half speed.' },
        { text: 'On position $2$', why: 'That is middle number $4$.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^2)$',
    timeExplain: 'About $2n$ middles, and from each at most $n / 2$ steps outwards.',
    space: '$O(1)$',
    spaceExplain: 'A few numbers besides the answer.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/longest-palindromic-substring',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/longest-palindromic-substring'
  }
};
