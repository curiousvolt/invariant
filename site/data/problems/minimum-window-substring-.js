export default {
  slug: 'minimum-window-substring-',
  topic: 'sliding-window',
  title: 'Minimum Window Substring',
  summary: 'Find the shortest unbroken piece of the text `s` that contains every letter of `t`, as often as `t` has it. If several are equally short, take the first. If there is none, the answer is empty.',
  defaultInput: { s: ['d', 'a', 'b', 'c', 'a', 'd', 'b'], t: ['a', 'b', 'd'] },
  extraInputs: [{ s: ['a', 'b'], t: ['c'] }, { s: ['a', 'a', 'b', 'a'], t: ['a', 'a'] }, { s: ['a'], t: ['a'] }],
  makeInput() {
    const n = 6 + Math.floor(Math.random() * 3);
    const s = Array.from({ length: n }, () => 'aabbcd'[Math.floor(Math.random() * 6)]);
    const t = Array.from({ length: 2 + Math.floor(Math.random() * 2) }, () => (Math.random() < 0.85 ? s[Math.floor(Math.random() * n)] : 'e'));
    return { s, t };
  },
  expected({ s, t }) {
    const covers = (part) => t.every((c) => part.filter((x) => x === c).length >= t.filter((x) => x === c).length);
    for (let len = 1; len <= s.length; len++) {
      for (let i = 0; i + len <= s.length; i++) {
        if (covers(s.slice(i, i + len))) return s.slice(i, i + len);
      }
    }
    return [];
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <map>',
    'int main() {',
    '  auto ref = [](const string& s, const string& t) -> string {',
    '    map<char, int> want;',
    '    for (char c : t) want[c]++;',
    '    int n = s.size();',
    '    for (int len = 1; len <= n; ++len) for (int i = 0; i + len <= n; ++i) {',
    '      map<char, int> have;',
    '      for (int j = i; j < i + len; ++j) have[s[j]]++;',
    '      bool ok = true;',
    '      for (auto& p : want) ok = ok && have[p.first] >= p.second;',
    '      if (ok) return s.substr(i, len);',
    '    }',
    '    return "";',
    '  };',
    '  vector<pair<string, string>> fixed = {{"ADOBECODEBANC", "ABC"}, {"a", "a"}, {"a", "aa"}, {"", "a"}, {"ab", "c"}, {"aaba", "aa"}, {"bba", "ab"}};',
    '  for (auto& f : fixed) if (shortestCover(f.first, f.second) != ref(f.first, f.second)) return 1;',
    '  for (int k = 0; k < 400; ++k) {',
    "    string s(rand() % 18, 'a'), t(1 + rand() % 4, 'a');",
    "    for (char& c : s) c = 'a' + rand() % 4;",
    "    for (char& c : t) c = 'a' + rand() % 4;",
    '    if (shortestCover(s, t) != ref(s, t)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'For the longest window you shrink when it breaks. For the shortest you shrink while it still works.',
    uses: [
      { title: 'All the words close together', detail: 'A search tool can show the shortest part of a page that contains all the words you typed.' },
      { title: 'A full team', detail: 'People stand in a line, each with one skill. Find the shortest stretch of the line that covers all the skills you need.' }
    ]
  },
  story: {
    title: 'One number says "complete"',
    text: 'After every letter you ask "is everything here now?". Comparing two sets of counts each time would be slow. So the code keeps a single number, `missing`: how many letters are still needed. It goes down only when a letter that is really needed comes in, and up only when one that cannot be spared leaves. Complete means `missing` is $0$.'
  },
  guessFirst: {
    question: 'You need the letters a, a, b. The window holds "a", "b", "b", "b". How many needed letters are still missing?',
    choices: ['None, since a and b are both there', 'One', 'Two'],
    correctIndex: 1,
    explanation: 'You need two a and have only one. The extra b do not help: a spare b cannot stand in for a missing a.'
  },
  onlyOneNote: 'Trying every piece works for very short texts, but checks the same letters again and again. The window is the one method worth writing.',
  approaches: [
    {
      id: 'window',
      name: 'Shrink while it is complete',
      wasteful: null,
      idea: 'Let letters in until nothing is missing. Then drop letters on the left as long as nothing is missing, and note the length each time.',
      hasCallStack: false,
      pseudo: [
        'need = empty map',
        'for each c in t:',
        '  need[c] = need[c] + 1',
        'missing = length of t',
        'left = 0',
        'start = 0',
        'best = infinity',
        'for right from 0 to length of s - 1:',
        '  c = s[right]',
        '  if need[c] > 0:',
        '    missing = missing - 1',
        '  need[c] = need[c] - 1',
        '  while missing == 0:',
        '    if right - left + 1 < best:',
        '      best = right - left + 1',
        '      start = left',
        '    out = s[left]',
        '    need[out] = need[out] + 1',
        '    if need[out] > 0:',
        '      missing = missing + 1',
        '    left = left + 1',
        'answer = empty list',
        'if best < infinity:',
        '  for i from start to start + best - 1:',
        '    append s[i] to answer',
        'return answer'
      ],
      cpp: [
        '#include <string>',
        '#include <vector>',
        '#include <unordered_map>',
        '#include <climits>',
        'using namespace std;',
        '',
        'string shortestCover(const string& s, const string& t) {',
        '    unordered_map<char, int> need;',
        '    for (char c : t) {',
        '        need[c]++;',
        '    }',
        '    int n = static_cast<int>(s.size());',
        '    int missing = static_cast<int>(t.size());',
        '    int left = 0;',
        '    int start = 0;',
        '    int best = INT_MAX;',
        '    for (int right = 0; right < n; ++right) {',
        '        char c = s[right];',
        '        if (need[c] > 0) {',
        '            missing--;',
        '        }',
        '        need[c]--;',
        '        while (missing == 0) {',
        '            if (right - left + 1 < best) {',
        '                best = right - left + 1;',
        '                start = left;',
        '            }',
        '            char out = s[left];',
        '            need[out]++;',
        '            if (need[out] > 0) {',
        '                missing++;',
        '            }',
        '            left++;',
        '        }',
        '    }',
        '    if (best == INT_MAX) {',
        '        return "";',
        '    }',
        '    return s.substr(start, best);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You pack a bag until it holds everything on your list. It also holds things you do not need. How do you get the smallest bag?',
          answer: 'Take things out from the back as long as the list is still covered.',
          choices: [
            { text: 'Take out from the back while the list is still covered', why: 'You stop just before something needed would be lost.', right: true },
            { text: 'Empty the bag and start again', why: 'Most of what is inside is still useful.' },
            { text: 'Add more things', why: 'A complete bag does not get smaller by adding.' }
          ],
          code: ['grow until everything needed is inside, then shrink while it still is'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'When do you compare the window with the best one so far?',
          answer: 'Each time the window is complete, before a letter is dropped.',
          choices: [
            { text: 'While it is complete, before each drop', why: 'Every complete window on the way is a candidate, and the last one is the shortest.', right: true },
            { text: 'After the shrinking has ended', why: 'By then a needed letter has gone, and the window is not complete.' },
            { text: 'Only at the end of the text', why: 'The best window may lie in the middle.' }
          ],
          code: ['for right from 0 to length of s - 1:', '  let s[right] in', '  while everything needed is inside:', '    note the window', '    drop s[left]'],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '3. What happens inside one repeat',
          question: '`need[c]` says how many more c you want. It is $0$, and a c comes in. What is `need[c]` now, and what does it mean?',
          answer: '$-1$: there is one c to spare.',
          choices: [
            { text: '$-1$, one to spare', why: 'You wanted none, and one came.', right: true },
            { text: '$0$, it is not needed', why: 'You must remember the spare one, or you cannot tell later that it may leave.' },
            { text: '$1$, one is there', why: 'The map holds what is still wanted, not what is inside.' }
          ],
          code: ['need = how many of each letter are still wanted', 'for right from 0 to length of s - 1:', '  c = s[right]', '  need[c] = need[c] - 1', '  while everything needed is inside:', '    note the window', '    out = s[left]', '    need[out] = need[out] + 1', '    left = left + 1'],
          added: [0, 2, 3, 6, 7, 8]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How can you know in one step that nothing is missing?',
          answer: 'Keep one number `missing`. It starts at the length of `t` and is updated with every letter.',
          choices: [
            { text: 'Keep a single count of missing letters', why: 'Checking it is one comparison with $0$.', right: true },
            { text: 'Go through the whole map each time', why: 'It works, but costs a loop at every step.' },
            { text: 'Compare the length of the window with that of `t`', why: 'A window can be long and still lack a letter.' }
          ],
          code: ['need = empty map', 'for each c in t:', '  need[c] = need[c] + 1', 'missing = length of t', 'left = 0', 'start = 0', 'best = infinity', 'for right from 0 to length of s - 1:', '  c = s[right]', '  need[c] = need[c] - 1', '  while missing == 0:', '    note the window', '    out = s[left]', '    need[out] = need[out] + 1', '    left = left + 1'],
          added: [0, 1, 2, 3, 4, 5, 6, 10]
        },
        {
          label: '5. The decision (condition)',
          question: 'An "a" is about to leave, and after giving it back `need[a]` is $0$. Does `missing` go up?',
          answer: 'It does not. $0$ means there are still exactly enough a inside. Only when `need[a]` rises above $0$ is one missing.',
          choices: [
            { text: 'It stays, since the window still has enough a', why: 'The one that left was a spare.', right: true },
            { text: 'It goes up, since a letter left', why: 'A spare letter may leave without harm.' },
            { text: 'It goes down', why: 'Nothing that was missing has come in.' }
          ],
          code: ['need = empty map', 'for each c in t:', '  need[c] = need[c] + 1', 'missing = length of t', 'left = 0', 'start = 0', 'best = infinity', 'for right from 0 to length of s - 1:', '  c = s[right]', '  if need[c] > 0:', '    missing = missing - 1', '  need[c] = need[c] - 1', '  while missing == 0:', '    if right - left + 1 < best:', '      best = right - left + 1', '      start = left', '    out = s[left]', '    need[out] = need[out] + 1', '    if need[out] > 0:', '      missing = missing + 1', '    left = left + 1'],
          added: [9, 10, 13, 14, 15, 18, 19]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The text never contains one of the needed letters. How do you notice that at the end?',
          answer: '`best` is still infinity, because no window was ever complete. Then the answer is empty.',
          choices: [
            { text: '`best` still has its starting value', why: 'Any complete window would have made it smaller.', right: true },
            { text: '`missing` is above $0$', why: 'The shrinking always ends that way, even after a good window.' },
            { text: '`start` is $0$', why: 'A real answer can start at position $0$.' }
          ],
          code: ['need = empty map', 'for each c in t:', '  need[c] = need[c] + 1', 'missing = length of t', 'left = 0', 'start = 0', 'best = infinity', 'for right from 0 to length of s - 1:', '  c = s[right]', '  if need[c] > 0:', '    missing = missing - 1', '  need[c] = need[c] - 1', '  while missing == 0:', '    if right - left + 1 < best:', '      best = right - left + 1', '      start = left', '    out = s[left]', '    need[out] = need[out] + 1', '    if need[out] > 0:', '      missing = missing + 1', '    left = left + 1', 'answer = empty list', 'if best < infinity:', '  for i from start to start + best - 1:', '    append s[i] to answer', 'return answer'],
          added: [21, 22, 23, 24, 25]
        }
      ],
      generateSteps({ s, t }) {
        const items = s.map((val, id) => ({ id, val }));
        const n = s.length;
        const steps = [];
        const need = new Map();
        for (const c of t) need.set(c, (need.get(c) || 0) + 1);
        let missing = t.length;
        let left = 0;
        let start = 0;
        let best = Infinity;
        let asks = 0;
        const push = ({ key, ...o }) => {
          const keys = [...need.keys()];
          steps.push({
            items: items.map((it) => ({ ...it })),
            trays: [
              { label: 'need (letter: still wanted)', items: keys.map((c) => ({ id: c, val: `${c}: ${need.get(c)}` })), active: key === undefined ? [] : [keys.indexOf(key)] },
              { label: 'best piece', items: best === Infinity ? [] : s.slice(start, start + best).map((val, i) => ({ id: `b${start + i}`, val })), active: [] }
            ],
            sorted: Array.from({ length: left }, (_, i) => i),
            ...o
          });
        };
        push({ say: `The piece must contain ${t.join(', ')}. So ${missing} letter${missing === 1 ? ' is' : 's are'} missing.`, vars: { missing }, pseudoLine: [0, 1, 2, 3], cppLine: [7, 8, 9, 12] });
        for (let right = 0; right < n; right++) {
          const c = s[right];
          const wanted = (need.get(c) || 0) > 0;
          if (wanted) missing--;
          need.set(c, (need.get(c) || 0) - 1);
          push({ key: c, say: wanted ? `"${c}" comes in and is needed. ${missing} letter${missing === 1 ? ' is' : 's are'} still missing.` : `"${c}" comes in, but is not needed. ${need.get(c) < 0 ? 'There is one more to spare.' : ''}`.trim(), vars: { left, right, missing }, pseudoLine: wanted ? [9, 10, 11] : [9, 11], cppLine: wanted ? [18, 19, 21] : [18, 21], active: [right], range: [left, right], pointers: { left, right } });
          while (missing === 0) {
            const len = right - left + 1;
            const better = len < best;
            if (better) {
              best = len;
              start = left;
            }
            push({ say: better ? `Nothing is missing. "${s.slice(left, right + 1).join('')}" has ${len} letter${len === 1 ? '' : 's'}, the shortest so far.` : `Nothing is missing, but a length of ${len} is not shorter than ${best}.`, vars: { left, right, missing, best }, pseudoLine: better ? [12, 13, 14, 15] : [12, 13], cppLine: better ? [22, 23, 24, 25] : [22, 23], active: [right], range: [left, right], pointers: { left, right } });
            const out = s[left];
            const spare = need.get(out) < 0;
            if (asks < 3) {
              asks++;
              push({
                key: out,
                say: `Try to make it shorter: "${out}" on the left is next to leave.`,
                ask: {
                  q: `need says ${out}: ${need.get(out)}. If one "${out}" leaves, is the window still complete?`,
                  choices: [
                    { text: 'It is, because that letter is spare', why: spare ? `A number below 0 means there is more "${out}" than needed.` : `0 means there is exactly enough "${out}", so none can be spared.`, right: spare },
                    { text: `It is not, one "${out}" will be missing`, why: spare ? `There is still enough "${out}" inside.` : `There was exactly enough "${out}", and now one is gone.`, right: !spare },
                    { text: 'It depends on the letters after the window', why: 'Only the letters inside the window count.' }
                  ]
                },
                vars: { left, right, missing, best }, pseudoLine: 16, cppLine: 27, active: [left], range: [left, right], pointers: { left, right }
              });
            }
            need.set(out, need.get(out) + 1);
            if (need.get(out) > 0) missing++;
            left++;
            push({ key: out, say: missing ? `"${out}" leaves, and now it is missing. Grow the window again.` : `"${out}" leaves. It was spare, so the window is still complete.`, vars: { left, right, missing, best }, pseudoLine: missing ? [16, 17, 18, 19, 20] : [16, 17, 18, 20], cppLine: missing ? [27, 28, 29, 30, 32] : [27, 28, 29, 32], active: [right], ...(left <= right ? { range: [left, right] } : {}), pointers: left < n ? { left, right } : { right } });
          }
        }
        const result = best === Infinity ? [] : s.slice(start, start + best);
        push({ say: result.length ? `The shortest piece is "${result.join('')}".` : 'No window was ever complete, so the answer is empty.', vars: { missing }, pseudoLine: result.length ? [21, 22, 23, 24, 25] : [21, 22, 25], cppLine: result.length ? 38 : [35, 36], found: result.map((_, i) => start + i), result });
        return steps;
      }
    }
  ],
  slips: [
    'Noting the window after the shrinking, when it is no longer complete.',
    'Lowering `missing` for every letter of `t` that comes in, even when there are already enough of it.',
    'Treating `t` as a set. If `t` has two a, the window needs two a.'
  ],
  quiz: [
    {
      q: 's is "aab" and t is "ab". What is the answer?',
      choices: [
        { text: '"ab"', why: 'The first a is spare and can be dropped.', right: true },
        { text: '"aab"', why: 'It is complete, but not the shortest.' },
        { text: '"b"', why: 'The a would be missing.' }
      ]
    },
    {
      q: 's is "ab" and t is "aa". What is the answer?',
      choices: [
        { text: 'Empty', why: 'Two a are needed, and the text has one.', right: true },
        { text: '"a"', why: 'One a is not two.' },
        { text: '"ab"', why: 'It still holds only one a.' }
      ]
    },
    {
      q: '`need[x]` is $-2$ and the window is complete. What does that tell you?',
      choices: [
        { text: 'Two x could leave without harm', why: 'A negative number counts the spare ones.', right: true },
        { text: 'Two x are missing', why: 'Missing letters show as a number above $0$.' },
        { text: 'There is a mistake in the code', why: 'Negative numbers are expected here.' }
      ]
    }
  ],
  cost: {
    time: '$O(n + m)$ average',
    timeExplain: 'Here $n$ is the length of `s` and $m$ the length of `t`. Each letter of `s` enters once and leaves at most once.',
    space: '$O(d)$',
    spaceExplain: 'The map has one entry for each different letter, $d$ in all.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/minimum-window-substring-',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/minimum-window-substring'
  }
};
