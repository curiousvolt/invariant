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
  slug: 'longest-substring-with-at-most-k-distinct-characters',
  topic: 'sliding-window',
  title: 'Longest Substring With At Most K Distinct Characters',
  summary: 'Find the length of the longest piece of a text, with letters side by side, that uses at most $k$ different letters.',
  defaultInput: { s: ['a', 'a', 'b', 'a', 'c', 'b', 'b', 'c'], k: 2 },
  extraInputs: [{ s: ['a'], k: 1 }, { s: ['a', 'b', 'c'], k: 3 }, { s: ['a', 'b', 'b', 'a'], k: 1 }],
  makeInput() {
    const n = 6 + Math.floor(Math.random() * 3);
    return { s: Array.from({ length: n }, () => 'abcd'[Math.floor(Math.random() * 4)]), k: 1 + Math.floor(Math.random() * 3) };
  },
  expected({ s, k }) {
    let best = 0;
    for (let i = 0; i < s.length; i++) for (let j = i; j < s.length; j++) if (new Set(s.slice(i, j + 1)).size <= k) best = Math.max(best, j - i + 1);
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  auto ref = [](const vector<char>& a, int k) {',
    '    int best = 0;',
    '    for (int i = 0; i < (int)a.size(); ++i) { set<char> s; for (int j = i; j < (int)a.size(); ++j) { s.insert(a[j]); if ((int)s.size() > k) break; best = max(best, j - i + 1); } }',
    '    return best;',
    '  };',
    '  auto run = [](const string& t) { return vector<char>(t.begin(), t.end()); };',
    '  if (longestPiece(run("eceba"), 2) != 3 || longestPiece(run("aa"), 1) != 2 || longestPiece(run(""), 2) != 0 || longestPiece(run("abc"), 9) != 3) return 1;',
    '  for (int t = 0; t < 500; ++t) {',
    '    vector<char> a(rand() % 25);',
    '    for (char& x : a) x = \'a\' + rand() % 6;',
    '    int k = 1 + rand() % 6;',
    '    if (longestPiece(a, k) != ref(a, k)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The window never has to become narrower than the best one found. It can simply slide on until it has a reason to grow.',
    uses: [
      { title: 'Reading with few symbols', detail: 'Which is the longest part of a song that uses at most three different notes?' },
      { title: 'Watching visitors', detail: 'The longest stretch of time in which at most $k$ different people used a machine.' }
    ]
  },
  story: {
    title: 'From two to any number',
    text: '"Fruit Into Baskets" is this very task with $k = 2$. The only change is the number in the condition. Often a story problem hides a general one, and solving the general one costs nothing extra.'
  },
  guessFirst: {
    question: 'The text is `abcabc` and $k$ is $3$. How long is the longest piece?',
    choices: ['$3$', '$6$', '$4$'],
    correctIndex: 1,
    explanation: 'The whole text uses only three different letters: `a`, `b` and `c`. How often they appear does not matter.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'shrink',
      name: 'Shrink until allowed',
      wasteful: null,
      idea: 'Take in one letter after the other. While there are more than $k$ different letters, drop letters on the left. Note the widest window.',
      hasCallStack: false,
      pseudo: [
        'count = empty map',
        'kinds = 0',
        'left = 0',
        'best = 0',
        'for right from 0 to length of s - 1:',
        '  c = s[right]',
        '  count[c] = count[c] + 1',
        '  if count[c] == 1:',
        '    kinds = kinds + 1',
        '  while kinds > k:',
        '    old = s[left]',
        '    count[old] = count[old] - 1',
        '    if count[old] == 0:',
        '      kinds = kinds - 1',
        '    left = left + 1',
        '  best = max(best, right - left + 1)',
        'return best'
      ],
      cpp: [
        '#include <vector>',
        '#include <string>',
        '#include <unordered_map>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int longestPiece(const vector<char>& s, int k) {',
        '    unordered_map<char, int> count;',
        '    int kinds = 0;',
        '    int left = 0;',
        '    int best = 0;',
        '    for (int right = 0; right < (int)s.size(); right++) {',
        '        char c = s[right];',
        '        count[c]++;',
        '        if (count[c] == 1) {',
        '            kinds++;',
        '        }',
        '        while (kinds > k) {',
        '            char old = s[left];',
        '            count[old]--;',
        '            if (count[old] == 0) {',
        '                kinds--;',
        '            }',
        '            left++;',
        '        }',
        '        best = max(best, right - left + 1);',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'A piece has too many different letters. Can a longer piece around it be fine?',
          answer: 'It cannot. Adding letters never lowers the number of different ones.',
          choices: [
            { text: 'A longer piece around it has too many as well', why: 'So the left edge has to move on.', right: true },
            { text: 'It can, if the new letters are the same', why: 'The old different ones are still inside.' },
            { text: 'It depends on $k$', why: 'It has already more than $k$.' }
          ],
          code: ['stretch a window to the right; when it has too many letters, shorten it on the left'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Take in the next letter, then drop letters on the left while there are too many kinds.',
          choices: [
            { text: 'One letter in, then as many out as needed', why: 'At the end of each round the window is allowed.', right: true },
            { text: 'One letter in, one letter out', why: 'Sometimes none has to leave, sometimes several.' },
            { text: 'Trying every start', why: 'The left edge already knows where to go on.' }
          ],
          code: ['for right from left to right:', '  take in s[right]', '  while there are too many kinds: drop s[left]'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A letter leaves on the left. When does the number of kinds go down?',
          answer: 'Only when it was the last one of its kind in the window.',
          choices: [
            { text: 'When its count reaches $0$', why: 'Otherwise the same letter still stands further right.', right: true },
            { text: 'Each time a letter leaves', why: '`a a b` without the first `a` still has two kinds.' },
            { text: 'When it equals the new letter', why: 'That has nothing to do with it.' }
          ],
          code: ['for right from left to right:', '  take in s[right]', '  while there are too many kinds: drop s[left], and count one kind less when none is left'],
          added: [2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does the window need to know about its letters?',
          answer: 'How often each one appears inside.',
          choices: [
            { text: 'A count for each letter inside', why: 'A count that rises to $1$ adds a kind, one that falls to $0$ takes it away.', right: true },
            { text: 'Only which letters are inside', why: 'Then you would not know when the last one leaves.' },
            { text: 'The first position of each letter', why: 'It changes when letters leave.' }
          ],
          code: ['count = empty map', 'kinds = 0', 'left = 0', 'best = 0', 'for right from 0 to length of s - 1:', '  c = s[right]', '  count[c] = count[c] + 1', '  if count[c] == 1:', '    kinds = kinds + 1', '  while there are too many kinds: drop s[left], and count one kind less when none is left'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'When is the width of the window a candidate for the answer?',
          answer: 'After the inner loop, when at most $k$ kinds are inside.',
          choices: [
            { text: 'After dropping', why: 'Then the window is allowed.', right: true },
            { text: 'Right after taking in the letter', why: 'It may have one kind too many.' },
            { text: 'Only if exactly $k$ kinds are inside', why: '"At most" allows fewer.' }
          ],
          code: ['count = empty map', 'kinds = 0', 'left = 0', 'best = 0', 'for right from 0 to length of s - 1:', '  c = s[right]', '  count[c] = count[c] + 1', '  if count[c] == 1:', '    kinds = kinds + 1', '  while kinds > k:', '    old = s[left]', '    count[old] = count[old] - 1', '    if count[old] == 0:', '      kinds = kinds - 1', '    left = left + 1', '  best = max(best, right - left + 1)', 'return best'],
          added: [9, 10, 11, 12, 13, 14, 15, 16]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: '$k$ is larger than the number of different letters in the text. What is the answer?',
          answer: 'The length of the whole text. The inner loop never runs.',
          choices: [
            { text: 'The whole length', why: 'There are never too many kinds.', right: true },
            { text: '$k$', why: 'The answer is a length, not a number of kinds.' },
            { text: '$0$', why: 'Every piece is allowed.' }
          ],
          code: ['count = empty map', 'kinds = 0', 'left = 0', 'best = 0', 'for right from 0 to length of s - 1:', '  c = s[right]', '  count[c] = count[c] + 1', '  if count[c] == 1:', '    kinds = kinds + 1', '  while kinds > k:', '    old = s[left]', '    count[old] = count[old] - 1', '    if count[old] == 0:', '      kinds = kinds - 1', '    left = left + 1', '  best = max(best, right - left + 1)', 'return best'],
          added: [15, 16]
        }
      ],
      generateSteps({ s, k }) {
        const steps = [];
        const count = new Map();
        let left = 0;
        let best = 0;
        let asks = 0;
        const push = (right, o) => steps.push({
          items: tiles(s), ...(right >= left ? { range: [left, right], pointers: left === right ? { 'left, right': left } : { left, right } } : {}),
          trays: [tray('letters inside', [...count].map(([x, c]) => `${x}: ${c}`))], vars: { k, kinds: count.size, best }, ...o
        });
        push(-1, { say: `At most ${k} different ${k === 1 ? 'letter' : 'letters'}. The window is empty.`, pseudoLine: [0, 1, 2, 3], cppLine: [7, 8, 9, 10] });
        s.forEach((c, right) => {
          count.set(c, (count.get(c) || 0) + 1);
          push(right, { say: `Take in ${c}. The window has ${count.size} different ${count.size === 1 ? 'letter' : 'letters'}.`, active: [right], pseudoLine: [5, 6, 7, 8], cppLine: [12, 13, 14, 15] });
          while (count.size > k) {
            const old = s[left];
            const last = count.get(old) === 1;
            if (asks < 3) {
              asks++;
              push(right, {
                say: `There are ${count.size} different letters, and ${k} ${k === 1 ? 'is' : 'are'} allowed. The ${old} on the left has to leave.`, active: [left], pseudoLine: [9, 10, 11, 14], cppLine: [17, 18, 19, 23],
                ask: ask(`The window is ${s.slice(left, right + 1).join('')}. The first letter leaves. How many different letters are inside then?`,
                  [`${count.size - 1}`, `It was the only ${old}.`, last], [`${count.size}`, last ? `There is no other ${old} inside.` : `Another ${old} is still inside.`, !last], [`${right - left}`, 'That is the number of letters, not of different ones.'], [`${count.size + 1}`, 'Letters that leave cannot add a new kind.'], [`${count.size - 2}`, 'One letter can take away one kind at most.'])
              });
            }
            count.set(old, count.get(old) - 1);
            if (last) count.delete(old);
            left++;
            push(right, { say: last ? `The last ${old} is gone. ${count.size} different ${count.size === 1 ? 'letter is' : 'letters are'} left.` : `One ${old} is gone, another is still inside. Go on dropping.`, active: [left - 1], ...(last ? { pseudoLine: [12, 13], cppLine: [20, 21] } : { pseudoLine: [9, 10, 11, 14], cppLine: [17, 18, 19, 23] }) });
          }
          const w = right - left + 1;
          if (w > best) {
            best = w;
            push(right, { say: `The window "${s.slice(left, right + 1).join('')}" has the length ${w}. That is the best so far.`, pseudoLine: 15, cppLine: 25 });
          }
        });
        if (!asks) push(-1, { say: 'All letters have been taken in.', pseudoLine: 15, cppLine: 25, ask: ask('No letter ever had to leave. What does that say about the text?', [`It has at most ${k} different letters`, 'So the whole text is one allowed piece.', true], ['It has no repeated letters', 'Repeats never cause a problem here.'], [`It has exactly ${k + 1} different letters`, 'Then one of them would have had to leave.']) });
        push(-1, { say: `The longest piece has ${best} letters.`, pseudoLine: 16, cppLine: 27, result: best });
        return steps;
      }
    },
    {
      id: 'never-shrink',
      name: 'Never get narrower',
      wasteful: 'After the window has reached a width, smaller windows are of no use, yet the inner loop makes the window narrow and lets it grow again.',
      idea: 'Move the left edge at most one step per round. A window with too many kinds then slides on with the same width, and grows only when it is allowed. Its final width is the answer.',
      hasCallStack: false,
      pseudo: [
        'count = empty map',
        'kinds = 0',
        'left = 0',
        'for right from 0 to length of s - 1:',
        '  c = s[right]',
        '  count[c] = count[c] + 1',
        '  if count[c] == 1:',
        '    kinds = kinds + 1',
        '  if kinds > k:',
        '    old = s[left]',
        '    count[old] = count[old] - 1',
        '    if count[old] == 0:',
        '      kinds = kinds - 1',
        '    left = left + 1',
        'return length of s - left'
      ],
      cpp: [
        '#include <vector>',
        '#include <string>',
        '#include <unordered_map>',
        'using namespace std;',
        '',
        'int longestPiece(const vector<char>& s, int k) {',
        '    unordered_map<char, int> count;',
        '    int kinds = 0;',
        '    int left = 0;',
        '    for (int right = 0; right < (int)s.size(); right++) {',
        '        char c = s[right];',
        '        count[c]++;',
        '        if (count[c] == 1) {',
        '            kinds++;',
        '        }',
        '        if (kinds > k) {',
        '            char old = s[left];',
        '            count[old]--;',
        '            if (count[old] == 0) {',
        '                kinds--;',
        '            }',
        '            left++;',
        '        }',
        '    }',
        '    return (int)s.size() - left;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You have already found a piece of length $5$. Which windows are still interesting?',
          answer: 'Only those longer than $5$. So the window may as well stay $5$ wide while it slides.',
          choices: [
            { text: 'Windows longer than $5$', why: 'Making the window narrower can never improve the answer.', right: true },
            { text: 'Windows of any length', why: 'Shorter ones cannot win any more.' },
            { text: 'Windows of exactly $5$', why: 'They only tie with what you have.' }
          ],
          code: ['keep the window as wide as the best so far and slide it along'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What happens in one round now?',
          answer: 'One letter comes in. If there are too many kinds, one letter leaves.',
          choices: [
            { text: 'One in, at most one out', why: 'So the width grows by one or stays.', right: true },
            { text: 'One in, as many out as needed', why: 'That was the first method.' },
            { text: 'One in, always one out', why: 'Then the window could never grow.' }
          ],
          code: ['for right from left to right:', '  take in s[right]', '  if there are too many kinds: drop one letter on the left'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'After dropping one letter, the window may still have too many kinds. Is that a problem?',
          answer: 'It is not. Its width does not count as a new record, because it has not grown.',
          choices: [
            { text: 'It just slides on', why: 'The width stands for a window that was allowed earlier.', right: true },
            { text: 'The answer becomes wrong', why: 'The width grows only in a round where the window is allowed.' },
            { text: 'The loop has to start again', why: 'Nothing has to be repeated.' }
          ],
          code: ['for right from left to right:', '  take in s[right]', '  if there are too many kinds: drop s[left] and count one kind less when none is left'],
          added: [2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which variable of the first method is no longer needed?',
          answer: '`best`. The width of the window itself is the best length.',
          choices: [
            { text: '`best`', why: 'The width never shrinks, so at the end it is the largest there was.', right: true },
            { text: '`left`', why: 'You need it to know which letter leaves.' },
            { text: '`count`', why: 'You need it to count the kinds.' }
          ],
          code: ['count = empty map', 'kinds = 0', 'left = 0', 'for right from 0 to length of s - 1:', '  c = s[right]', '  count[c] = count[c] + 1', '  if count[c] == 1:', '    kinds = kinds + 1', '  if there are too many kinds: drop s[left] and count one kind less when none is left'],
          added: [0, 1, 2, 3, 4, 5, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does the window get wider?',
          answer: 'In a round with at most $k$ kinds: `right` moves on and `left` stays.',
          choices: [
            { text: 'When nothing has to leave', why: 'Then the present window is allowed and longer than all before.', right: true },
            { text: 'In every round', why: 'With too many kinds, `left` moves along.' },
            { text: 'When a new letter comes in', why: 'A new kind may be one too many.' }
          ],
          code: ['count = empty map', 'kinds = 0', 'left = 0', 'for right from 0 to length of s - 1:', '  c = s[right]', '  count[c] = count[c] + 1', '  if count[c] == 1:', '    kinds = kinds + 1', '  if kinds > k:', '    old = s[left]', '    count[old] = count[old] - 1', '    if count[old] == 0:', '      kinds = kinds - 1', '    left = left + 1', 'return length of s - left'],
          added: [8, 9, 10, 11, 12, 13, 14]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The loop is over. How wide is the window?',
          answer: 'From `left` to the end of the text: `length - left`.',
          choices: [
            { text: '`length of s - left`', why: 'The right edge has reached the last letter.', right: true },
            { text: '`right - left`', why: 'With `right` on the last letter, one is missing.' },
            { text: '`left`', why: 'That is the number of letters that were dropped.' }
          ],
          code: ['count = empty map', 'kinds = 0', 'left = 0', 'for right from 0 to length of s - 1:', '  c = s[right]', '  count[c] = count[c] + 1', '  if count[c] == 1:', '    kinds = kinds + 1', '  if kinds > k:', '    old = s[left]', '    count[old] = count[old] - 1', '    if count[old] == 0:', '      kinds = kinds - 1', '    left = left + 1', 'return length of s - left'],
          added: [14]
        }
      ],
      generateSteps({ s, k }) {
        const steps = [];
        const count = new Map();
        let left = 0;
        let asks = 0;
        const push = (right, o) => steps.push({
          items: tiles(s), ...(right >= left ? { range: [left, right], pointers: left === right ? { 'left, right': left } : { left, right } } : {}),
          trays: [tray('letters inside', [...count].map(([x, c]) => `${x}: ${c}`))], vars: { k, kinds: count.size, width: right < 0 ? 0 : right - left + 1 }, ...o
        });
        push(-1, { say: 'The window will grow or slide, but never get narrower.', pseudoLine: [0, 1, 2], cppLine: [6, 7, 8] });
        s.forEach((c, right) => {
          count.set(c, (count.get(c) || 0) + 1);
          const many = count.size > k;
          if (asks < 3 && right > 0 && (many || asks < 1)) {
            asks++;
            push(right, {
              say: `Take in ${c}. The window is "${s.slice(left, right + 1).join('')}" with ${count.size} different ${count.size === 1 ? 'letter' : 'letters'}.`, active: [right], pseudoLine: [4, 5, 6, 7], cppLine: [10, 11, 12, 13],
              ask: ask(`The window is "${s.slice(left, right + 1).join('')}", and at most ${k} different ${k === 1 ? 'letter is' : 'letters are'} allowed. What happens to it?`,
                ['It grows', many ? `${count.size} different letters are too many.` : 'It is allowed, so nothing leaves.', !many],
                ['It slides on with the same width', many ? 'One letter came in, one leaves on the left.' : 'Nothing has to leave.', many],
                ['It gets narrower than before', 'At most one letter leaves for each one that comes in.'])
            });
          }
          if (many) {
            const old = s[left];
            count.set(old, count.get(old) - 1);
            if (!count.get(old)) count.delete(old);
            left++;
            push(right, { say: `Too many kinds. Drop ${old} on the left. The width stays ${right - left + 1}.`, active: [left - 1], pseudoLine: [8, 9, 10, 11, 12, 13], cppLine: [15, 16, 17, 18, 19, 21] });
          } else push(right, { say: `That is allowed. The window has grown to the width ${right - left + 1}.`, active: [right], pseudoLine: [4, 5, 6, 7], cppLine: [10, 11, 12, 13] });
        });
        if (!asks) push(s.length - 1, { say: 'All letters have been taken in.', pseudoLine: [4, 5, 6, 7], cppLine: [10, 11, 12, 13], ask: ask('Nothing ever had to leave. What is the answer?', ['The length of the text', 'The window holds all of it.', true], ['0', 'The window is not empty.'], ['k', 'k counts kinds, not letters.']) });
        push(s.length - 1, { say: `The final width is ${s.length} - ${left} = ${s.length - left}. That is the longest piece.`, pseudoLine: 14, cppLine: 24, result: s.length - left });
        return steps;
      }
    }
  ],
  slips: [
    'Counting letters instead of kinds. `aaaa` has one kind.',
    'Using the size of the map as the number of kinds. Letters with count $0$ are still in it.',
    'Asking for exactly $k$ kinds. A piece with fewer kinds is allowed too.'
  ],
  quiz: [
    {
      q: 'The text is `aabbcc` and $k = 2$. What is the longest length?',
      choices: [
        { text: '$4$', why: 'aabb or bbcc.', right: true },
        { text: '$6$', why: 'The whole text has three kinds.' },
        { text: '$2$', why: 'Two kinds may appear several times each.' }
      ]
    },
    {
      q: 'The text is `abab` and $k = 1$. What is the longest length?',
      choices: [
        { text: '$1$', why: 'Neighbours always differ, so one letter is all.', right: true },
        { text: '$2$', why: 'The two a are not next to each other.' },
        { text: '$4$', why: 'That would need two kinds.' }
      ]
    },
    {
      q: 'The window is `aab` with counts a: 2 and b: 1. The first letter leaves. How many kinds are inside?',
      choices: [
        { text: '$2$', why: 'One a and one b are still there.', right: true },
        { text: '$1$', why: 'An a is still inside.' },
        { text: '$3$', why: 'There were never three kinds.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each of the $n$ letters enters once and leaves at most once. Both methods share this bound. The second one only does less work.',
    space: '$O(d)$',
    spaceExplain: 'One count for each of the $d$ different letters in the text.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/longest-substring-with-at-most-k-distinct-characters',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/longest-substring-with-at-most-k-distinct-characters'
  }
};
