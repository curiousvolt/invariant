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
  slug: 'palindrome-partitioning',
  topic: 'recursion',
  title: 'Palindrome partitioning',
  summary: 'Cut a word into pieces so that every piece reads the same forwards and backwards. Find all ways to do it.',
  defaultInput: { s: 'aabb' },
  extraInputs: [{ s: 'a' }, { s: 'abc' }, { s: 'aaa' }],
  makeInput() {
    const n = 3 + Math.floor(Math.random() * 2);
    return { s: Array.from({ length: n }, () => 'ab'[Math.floor(Math.random() * 2)]).join('') };
  },
  expected({ s }) {
    const out = [];
    for (let m = (1 << (s.length - 1)) - 1; m >= 0; m--) {
      const parts = [''];
      [...s].forEach((c, i) => {
        parts[parts.length - 1] += c;
        if (i < s.length - 1 && (m >> (s.length - 2 - i)) & 1) parts.push('');
      });
      if (parts.every((p) => p === [...p].reverse().join(''))) out.push(parts);
    }
    return out;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <algorithm>',
    'int main() {',
    '  for (int t = 0; t < 200; ++t) {',
    '    string s;',
    '    int n = 1 + rand() % 9;',
    '    for (int i = 0; i < n; ++i) s += char(\'a\' + rand() % (1 + t % 3));',
    '    vector<vector<string>> want;',
    '    for (int m = 0; m < (1 << (n - 1)); ++m) {',
    '      vector<string> parts(1);',
    '      bool ok = true;',
    '      for (int i = 0; i < n; ++i) { parts.back() += s[i]; if (i + 1 < n && (m >> i & 1)) parts.push_back(""); }',
    '      for (auto& p : parts) if (p != string(p.rbegin(), p.rend())) ok = false;',
    '      if (ok) want.push_back(parts);',
    '    }',
    '    vector<vector<string>> got = palindromeCuts(s);',
    '    sort(got.begin(), got.end());',
    '    sort(want.begin(), want.end());',
    '    if (got != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You do not need to see the whole cut at once. Choose a good first piece and leave the rest of the word to the same idea.',
    uses: [
      { title: 'Cutting a text into words', detail: 'A text without spaces can be split in the same way: choose a first piece that is a real word, then split the rest.' },
      { title: 'Cutting a strip with a pattern', detail: 'If every piece of a printed strip must look the same from both sides, the possible cuts are found like this.' }
    ]
  },
  story: {
    title: 'A check instead of a map',
    text: 'There are $2^{n-1}$ ways to cut a word of $n$ letters, because between any two letters you either cut or not. Most of them have a bad piece somewhere. By testing each piece as soon as it is cut off, whole families of bad cuts are never looked at.'
  },
  guessFirst: {
    question: 'In how many ways can `aaa` be cut into such pieces?',
    choices: ['$1$', '$3$', '$4$'],
    correctIndex: 2,
    explanation: 'Any piece made of equal letters reads the same both ways. So every cut works: `a|a|a`, `a|aa`, `aa|a` and `aaa`.'
  },
  onlyOneNote: 'Every valid way has to be written out, so the work cannot shrink much. The one idea is to test each piece before going on.',
  approaches: [
    {
      id: 'first-piece',
      name: 'Choose the first piece',
      wasteful: null,
      idea: 'Try every length for the first piece. If the piece reads the same both ways, keep it and cut the rest in the same manner. When nothing is left, write the pieces down.',
      hasCallStack: true,
      pseudo: [
        'procedure isPalindrome(s, left, right):',
        '  while left < right:',
        '    if s[left] != s[right]:',
        '      return false',
        '    left = left + 1',
        '    right = right - 1',
        '  return true',
        'procedure cut(start, pieces, s, out):',
        '  if start == length of s:',
        '    append list(pieces) to out',
        '    return',
        '  for end from start to length of s - 1:',
        '    if isPalindrome(s, start, end):',
        '      append s[start .. end] to pieces',
        '      cut(end + 1, pieces, s, out)',
        '      pieces.pop_back()',
        'procedure palindromeCuts(s):',
        '  out = empty list',
        '  pieces = empty list',
        '  cut(0, pieces, s, out)',
        '  return out'
      ],
      cpp: [
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'bool isPalindrome(const string& s, int left, int right) {',
        '    while (left < right) {',
        '        if (s[left] != s[right]) {',
        '            return false;',
        '        }',
        '        left++;',
        '        right--;',
        '    }',
        '    return true;',
        '}',
        '',
        'void cut(int start, vector<string>& pieces, const string& s, vector<vector<string>>& out) {',
        '    if (start == (int)s.size()) {',
        '        out.push_back(pieces);',
        '        return;',
        '    }',
        '    for (int end = start; end < (int)s.size(); end++) {',
        '        if (isPalindrome(s, start, end)) {',
        '            pieces.push_back(s.substr(start, end - start + 1));',
        '            cut(end + 1, pieces, s, out);',
        '            pieces.pop_back();',
        '        }',
        '    }',
        '}',
        '',
        'vector<vector<string>> palindromeCuts(const string& s) {',
        '    vector<vector<string>> out;',
        '    vector<string> pieces;',
        '    cut(0, pieces, s, out);',
        '    return out;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You have cut off a good first piece. What is left to do?',
          answer: 'Cut the rest of the word in all good ways. That is the same task with a shorter word.',
          choices: [
            { text: 'The same task for the rest of the word', why: 'Whatever the first piece was, the rest does not depend on it.', right: true },
            { text: 'Cut the first piece again', why: 'It is good already, and other lengths get their own turn.' },
            { text: 'Check the whole word', why: 'Only the pieces have to read the same both ways.' }
          ],
          code: ['cut off a first piece that reads the same both ways, then cut the rest'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats at one place in the word?',
          answer: 'Try every possible end for the next piece.',
          choices: [
            { text: 'Trying each length for the next piece', why: 'The piece may have one letter, or two, up to the whole rest.', right: true },
            { text: 'Trying each letter of the alphabet', why: 'The letters are given.' },
            { text: 'Moving the start back', why: 'The letters before the start are cut already.' }
          ],
          code: ['for each possible end of the next piece:', '  if the piece is good, keep it and cut the rest'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you test one piece?',
          answer: 'Compare its first letter with its last, then move both ends inwards.',
          choices: [
            { text: 'Compare letters from both ends inwards', why: 'One pair that differs is enough to say it is bad.', right: true },
            { text: 'Compare neighbouring letters', why: 'In `aba` the neighbours differ, and it is still good.' },
            { text: 'Look whether all letters are equal', why: '`aba` is good too.' }
          ],
          code: ['procedure isPalindrome(s, left, right):', '  while left < right:', '    if s[left] != s[right]:', '      return false', '    left = left + 1', '    right = right - 1', '  return true', 'for each possible end of the next piece:', '  if the piece is good, keep it and cut the rest'],
          added: [0, 1, 2, 3, 4, 5, 6]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does a call need, besides the word?',
          answer: 'The place where the rest begins, and the pieces cut so far.',
          choices: [
            { text: '`start` and the pieces so far', why: 'From these two everything else follows.', right: true },
            { text: 'The length of the last piece', why: 'It can be read from the pieces.' },
            { text: 'The number of ways found', why: 'They are collected in a common list.' }
          ],
          code: ['procedure isPalindrome(s, left, right):', '  while left < right:', '    if s[left] != s[right]:', '      return false', '    left = left + 1', '    right = right - 1', '  return true', 'procedure cut(start, pieces, s, out):', '  for end from start to length of s - 1:', '    if isPalindrome(s, start, end):', '      append s[start .. end] to pieces', '      cut(end + 1, pieces, s, out)'],
          added: [7, 8, 9, 10, 11]
        },
        {
          label: '5. The decision (condition)',
          question: 'A piece is not good. What do you do?',
          answer: 'Leave it and try a longer one. A longer piece may be good.',
          choices: [
            { text: 'Try the next longer piece', why: '`ab` is bad and `aba` is good.', right: true },
            { text: 'Leave the loop', why: 'Later ends can still give a good piece.' },
            { text: 'Keep it and go on with the rest', why: 'One bad piece spoils the whole way.' }
          ],
          code: ['procedure isPalindrome(s, left, right):', '  while left < right:', '    if s[left] != s[right]:', '      return false', '    left = left + 1', '    right = right - 1', '  return true', 'procedure cut(start, pieces, s, out):', '  if start == length of s:', '    append list(pieces) to out', '    return', '  for end from start to length of s - 1:', '    if isPalindrome(s, start, end):', '      append s[start .. end] to pieces', '      cut(end + 1, pieces, s, out)', '      pieces.pop_back()', 'procedure palindromeCuts(s):', '  out = empty list', '  pieces = empty list', '  cut(0, pieces, s, out)', '  return out'],
          added: [8, 9, 10, 15, 16, 17, 18, 19, 20]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Can it happen that no way is found at all?',
          answer: 'It cannot. Pieces of a single letter always read the same both ways.',
          choices: [
            { text: 'Never: cutting after every letter always works', why: 'So each word has at least one way.', right: true },
            { text: 'With an odd number of letters', why: 'Single letters work for any length.' },
            { text: 'If all letters differ', why: 'Then the cut into single letters is the only way.' }
          ],
          code: ['procedure isPalindrome(s, left, right):', '  while left < right:', '    if s[left] != s[right]:', '      return false', '    left = left + 1', '    right = right - 1', '  return true', 'procedure cut(start, pieces, s, out):', '  if start == length of s:', '    append list(pieces) to out', '    return', '  for end from start to length of s - 1:', '    if isPalindrome(s, start, end):', '      append s[start .. end] to pieces', '      cut(end + 1, pieces, s, out)', '      pieces.pop_back()', 'procedure palindromeCuts(s):', '  out = empty list', '  pieces = empty list', '  cut(0, pieces, s, out)', '  return out'],
          added: [8, 9]
        }
      ],
      generateSteps({ s }) {
        const chars = [...s];
        const steps = [];
        const pieces = [];
        const out = [];
        const open = [];
        let asks = 0;
        const push = (start, end, o) => steps.push({
          items: tiles(chars), sorted: chars.map((_, k) => k).filter((k) => k < start), ...(end >= start ? { range: [start, end] } : {}),
          trays: [tray('pieces', pieces), tray('ways found', out.map((w) => w.join('|')))], callStack: open.map((x) => `cut(${x})`), vars: { start, ways: out.length }, ...o
        });
        push(0, -1, { say: `Cut "${s}" into pieces that read the same both ways.`, pseudoLine: [17, 18, 19], cppLine: [30, 31, 32] });
        const good = (p) => p === [...p].reverse().join('');
        const cut = (start) => {
          open.push(start);
          if (start === s.length) {
            out.push([...pieces]);
            push(start, -1, { say: `Nothing is left. Write down ${pieces.join(' | ')}.`, pseudoLine: [8, 9, 10], cppLine: [16, 17, 18] });
            open.pop();
            return;
          }
          for (let end = start; end < s.length; end++) {
            const p = s.slice(start, end + 1);
            const ok = good(p);
            if (asks < 3 && end > start) {
              asks++;
              push(start, end, {
                say: `The next piece could be "${p}".`, pseudoLine: [1, 2, 3, 4, 5, 6], cppLine: [5, 6, 7, 9, 10, 12], compare: [start, end],
                ask: ask(`The next piece could be "${p}". What do you do?`,
                  ['Keep it and cut the rest', ok ? 'It reads the same both ways.' : `Backwards it reads "${[...p].reverse().join('')}".`, ok],
                  [end < s.length - 1 ? 'Leave it and try a longer piece' : 'Leave it and go back', ok ? 'It is a good piece, so its ways must be found first.' : `Backwards it reads "${[...p].reverse().join('')}", so it is not allowed.`, !ok],
                  ['Keep it and stop', 'All letters must end up in a piece, and all ways are wanted.'])
              });
            }
            if (!ok) {
              push(start, end, { say: `"${p}" reads "${[...p].reverse().join('')}" backwards. It is not allowed.`, pseudoLine: 11, cppLine: 20, active: [start, end] });
              continue;
            }
            pieces.push(p);
            push(start, end, { say: `"${p}" reads the same both ways. Keep it and cut the rest${end === s.length - 1 ? ', which is empty' : ''}.`, pseudoLine: [12, 13, 14], cppLine: [21, 22, 23], active: Array.from({ length: p.length }, (_, k) => start + k) });
            cut(end + 1);
            pieces.pop();
            push(start, end, { say: `Take "${p}" back and look for a longer piece.`, pseudoLine: 15, cppLine: 24 });
          }
          open.pop();
        };
        cut(0);
        push(s.length, -1, { say: `Done. There ${out.length === 1 ? 'is 1 way' : `are ${out.length} ways`}.`, pseudoLine: 20, cppLine: 33, result: out });
        return steps;
      }
    }
  ],
  slips: [
    'Leaving the loop at the first bad piece. A longer one can be good again.',
    'Forgetting to take a piece back before trying a longer one.',
    'Going on at `start + 1` instead of `end + 1` after a piece of several letters.'
  ],
  quiz: [
    {
      q: 'In how many ways can `aba` be cut?',
      choices: [
        { text: '$2$', why: 'Into a, b, a, and as one piece.', right: true },
        { text: '$1$', why: 'The whole word is good as well.' },
        { text: '$4$', why: 'The cuts with ab or ba have a bad piece.' }
      ]
    },
    {
      q: 'The word has $4$ different letters. How many ways are there?',
      choices: [
        { text: '$1$', why: 'Only single letters are good pieces.', right: true },
        { text: '$0$', why: 'Single letters always work.' },
        { text: '$8$', why: 'That is the number of all cuts, good and bad.' }
      ]
    },
    {
      q: 'Why is a piece tested before the rest is cut?',
      choices: [
        { text: 'A bad piece spoils every way that contains it', why: 'So the work for the rest can be saved.', right: true },
        { text: 'The rest might be empty', why: 'That is allowed, it is the end.' },
        { text: 'Otherwise the letters would change', why: 'Cutting changes no letters.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot 2^n)$',
    timeExplain: 'In the worst case, a word of equal letters, all $2^{n-1}$ cuts are good, and each needs about $n$ steps.',
    space: '$O(n)$',
    spaceExplain: 'At most $n$ pieces and $n + 1$ open calls, besides the answer itself.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/palindrome-partitioning',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/recursion-and-backtracking/palindromic-partitioning'
  }
};
