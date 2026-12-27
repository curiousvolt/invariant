// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure shortestWindow(s, t):',
  '  best = none',
  '  i = 0, j = 0',
  '  while i < length of s:',
  '    if s[i] == t[j]: j = j + 1',
  '    if j == length of t:',
  '      end = i',
  '      while j > 0:',
  '        if s[i] == t[j - 1]: j = j - 1',
  '        i = i - 1',
  '      i = i + 1',
  '      if s[i..end] is shorter than best: best = s[i..end]',
  '    i = i + 1',
  '  return best'
];

export default {
  slug: 'minimum-window-subsequence',
  topic: 'sliding-window',
  title: 'Minimum Window Subsequence',
  summary: 'Find the shortest piece of $s$ in which the letters of $t$ appear in the right order, not necessarily side by side. With equal lengths, take the first one. If there is none, return the empty text.',
  defaultInput: { s: 'abcdebdde', t: 'bde' },
  extraInputs: [{ s: 'abc', t: 'd' }, { s: 'aa', t: 'aa' }, { s: 'xaxbab', t: 'ab' }],
  makeInput() {
    const s = Array.from({ length: 6 + Math.floor(Math.random() * 3) }, () => 'abc'[Math.floor(Math.random() * 3)]).join('');
    return { s, t: Array.from({ length: 2 }, () => 'abc'[Math.floor(Math.random() * 3)]).join('') };
  },
  expected({ s, t }) {
    const holds = (w) => {
      let j = 0;
      for (const c of w) if (c === t[j]) j++;
      return j === t.length;
    };
    for (let len = 1; len <= s.length; len++) for (let i = 0; i + len <= s.length; i++) if (holds(s.slice(i, i + len))) return s.slice(i, i + len);
    return '';
  },
  cppTest: [
    '#include <cstdlib>',
    'bool holds(string w, string t) { size_t j = 0; for (char c : w) if (j < t.size() && c == t[j]) ++j; return j == t.size(); }',
    'int main() {',
    '  for (int k = 0; k < 3000; ++k) {',
    '    string s, t, want;',
    '    for (int i = 1 + rand() % 12; i > 0; --i) s += char(\'a\' + rand() % 3);',
    '    for (int i = 1 + rand() % 4; i > 0; --i) t += char(\'a\' + rand() % 3);',
    '    for (size_t len = 1; len <= s.size() && want.empty(); ++len) for (size_t i = 0; i + len <= s.size() && want.empty(); ++i) if (holds(s.substr(i, len), t)) want = s.substr(i, len);',
    '    if (shortestWindow(s, t) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Walking forwards, you find where a window ends. Walking backwards from there, you find where it should have begun.',
    uses: [
      { title: 'Searching in records', detail: 'In which shortest stretch did login, change and logout happen in this order?' },
      { title: 'Forth and back', detail: 'A first pass finds the end, a second one from there tightens the start.' }
    ]
  },
  story: {
    title: 'Walk on, then look back',
    text: 'Tick off the letters of $t$ one after the other while walking through $s$. When the last one is ticked off, a window ends here. But its start is not good yet, for perhaps you ticked off the first letter too early. So walk back from the end and tick off the letters of $t$ from the last to the first. As each is taken as late as possible, you stop at the best start for this end. Then go on right behind this start.'
  },
  guessFirst: {
    question: '$s$ is `aab` and $t$ is `ab`. What is the shortest window?',
    choices: ['`aab`', '`ab`', '`b`'],
    correctIndex: 1,
    explanation: 'The first `a` is not needed. The second one is closer to the `b`.'
  },
  onlyOneNote: 'A table over all places in $s$ and $t$ gives the same answer in $n \\cdot m$ steps, but takes $n \\cdot m$ room.',
  approaches: [
    {
      id: 'forth-and-back',
      name: 'Forth and back',
      wasteful: null,
      idea: 'Match $t$ from left to right. At a full match, go back from there and match $t$ from right to left. That gives the shortest window with this end.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <string>',
        'using namespace std;',
        '',
        'string shortestWindow(string s, string t) {',
        '    int n = (int)s.size();',
        '    int m = (int)t.size();',
        '    int start = -1;',
        '    int best = n + 1;',
        '    int j = 0;',
        '    int i = 0;',
        '    while (i < n) {',
        '        if (s[i] == t[j]) {',
        '            j++;',
        '        }',
        '        if (j == m) {',
        '            int end = i;',
        '            while (j > 0) {',
        '                if (s[i] == t[j - 1]) {',
        '                    j--;',
        '                }',
        '                i--;',
        '            }',
        '            i++;',
        '            if (end - i + 1 < best) {',
        '                best = end - i + 1;',
        '                start = i;',
        '            }',
        '        }',
        '        i++;',
        '    }',
        '    return start < 0 ? "" : s.substr(start, best);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What must a window contain?',
          answer: 'The letters of $t$ in their order, with other letters allowed between them.',
          choices: [
            { text: 'The letters of $t$ in order', why: 'They need not be neighbours.', right: true },
            { text: '$t$ as one piece', why: 'Then it would be a simple text search.' },
            { text: 'The letters of $t$ in any order', why: 'That is another task.' }
          ],
          code: ['find a match, then tighten its start; keep the shortest'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Walk forwards to a full match, walk back to its best start, go on.',
          choices: [
            { text: 'Forwards, back, forwards again', why: 'Each full match gives one window.', right: true },
            { text: 'Only forwards', why: 'Then windows would be too long.' },
            { text: 'Test each window', why: 'There are about $n^2 / 2$ of them.' }
          ],
          code: ['walk through s and match t', 'at a full match: walk back to its best start'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What do you do on the way back?',
          answer: 'Match $t$ from its last letter to its first.',
          choices: [
            { text: 'Match $t$ backwards', why: 'So each letter is taken as late as possible.', right: true },
            { text: 'Match $t$ forwards again', why: 'You are walking to the left.' },
            { text: 'Look only for the first letter of $t$', why: 'The letters between must fit too.' }
          ],
          code: ['for each i: if s[i] == t[j], j = j + 1', 'when all of t is matched:', '  end = i', '  walk back, matching t from the end', '  compare s[i..end] with best'],
          added: [0, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'A finger in each text, the end of the window, and the best window.',
          choices: [
            { text: '`i`, `j`, `end` and `best`', why: 'For `best`, start and length are enough.', right: true },
            { text: 'All windows', why: 'Only the shortest is needed.' },
            { text: 'The places of all matched letters', why: 'The way back finds them again.' }
          ],
          code: [...plan.slice(0, 7), '      walk back until all of t is matched again', '      keep s[i..end] if it is shorter', plan[12], plan[13]],
          added: [1, 2, 3, 9, 10]
        },
        {
          label: '5. The decision (condition)',
          question: 'After the way back, where does the search go on?',
          answer: 'Right behind the start of this window.',
          choices: [
            { text: 'One place behind the start', why: 'A later window must begin later, or it would be longer.', right: true },
            { text: 'Behind the end', why: 'Windows may overlap, and one would be missed.' },
            { text: 'At the start again', why: 'Then the same window would be found for ever.' }
          ],
          code: plan,
          added: [7, 8, 9, 10, 11]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Two windows have the same length. Which one is kept?',
          answer: 'The first, since only a shorter one replaces it.',
          choices: [
            { text: 'The first', why: '"Shorter" is tested, not "at most as long".', right: true },
            { text: 'The last', why: 'For that you would need `<=`.' },
            { text: 'Both', why: 'One text is returned.' }
          ],
          code: plan,
          added: [1, 13]
        }
      ],
      generateSteps({ s, t }) {
        const steps = [];
        const [n, m] = [s.length, t.length];
        let [i, j, best, asks] = [0, 0, null, 0];
        const push = (o, end = null) => steps.push({ items: [...s].map((val, k) => ({ id: k, val })), active: i < n && i >= 0 ? [i] : [], ...(end === null ? {} : { range: [Math.max(i, 0), end] }), pointers: i < n && i >= 0 ? { i, ...(end === null ? {} : { end }) } : {}, trays: [{ label: 't', items: [...t].map((val, k) => ({ id: k, val })), active: j < m ? [j] : [] }], vars: { j, best: best === null ? 'none' : best }, ...o });
        push({ say: `Look for the letters of "${t}" in this order.`, pseudoLine: [1, 2], cppLine: [6, 7, 8, 9] });
        while (i < n) {
          const hit = s[i] === t[j];
          const o = { say: `s[${i}] is ${s[i]}. The letter wanted is ${t[j]}.`, pseudoLine: [3, 4], cppLine: [10, 11] };
          if (asks < 1) {
            asks++;
            o.ask = ask(`The letter here is ${s[i]}, and ${t[j]} is wanted. What now?`, ['Tick it off and go on', hit ? 'It fits.' : 'It is another letter.', hit && m > 1], ['Go on without ticking off', hit ? 'It fits and can be ticked off.' : 'Other letters may stand between.', !hit], [m > 1 ? 'Start over' : 'A window ends here', m > 1 ? 'Other letters are allowed between, so nothing is lost.' : hit ? 'All of t is matched.' : 'The letter does not fit.', hit && m === 1]);
          }
          push(o);
          if (hit) {
            j++;
            if (j < m) push({ say: `${s[i]} is ticked off. Next ${t[j]} is wanted.`, pseudoLine: 4, cppLine: [11, 12] });
          }
          if (j === m) {
            const end = i;
            const first = (() => { let [a, b] = [i, m]; for (;;) { if (s[a] === t[b - 1]) b--; if (!b) return a; a--; } })();
            const full = { say: `All of "${t}" is matched. A window ends at ${end}.`, pseudoLine: [5, 6], cppLine: [14, 15] };
            if (asks < 4) {
              asks++;
              full.ask = ask('How do you find the best start for this end?', ['Walk back and match t from its last letter', 'So each letter is taken as late as possible.', true], ['Take the place where the first letter was ticked off', 'A later one may do as well.'], ['Take the start of s', 'Then the window would be too long.']);
            }
            push(full, end);
            for (;;) {
              if (s[i] === t[j - 1]) j--;
              if (!j) break;
              i--;
            }
            const w = s.slice(first, end + 1);
            push({ say: `The way back ends at ${i}. The window is "${w}".`, pseudoLine: [7, 8, 9, 10], cppLine: [16, 17, 18, 20, 22] }, end);
            const better = best === null || w.length < best.length;
            const before = best;
            if (better) best = w;
            push({ say: better ? `"${w}" is the shortest so far.` : `"${w}" is not shorter than "${before}".`, pseudoLine: 11, cppLine: better ? [23, 24, 25] : 23 }, end);
          }
          i++;
          if (i < n && j === 0 && steps.at(-1).pseudoLine === 11) push({ say: `Go on right behind the start, at ${i}.`, pseudoLine: 12, cppLine: 28 });
        }
        push({ say: best === null ? `s is over. "${t}" was never fully matched.` : `s is over. The shortest window is "${best}".`, pseudoLine: 13, cppLine: 30, result: best ?? '' });
        return steps;
      }
    }
  ],
  slips: [
    'Going on behind the end of the window. Overlapping windows are then missed.',
    'Taking the first ticked letter as the start, without walking back.',
    'Using `<=` when comparing lengths. Then the last window would win.'
  ],
  quiz: [
    {
      q: 'What is the difference to "smallest window that contains all letters"?',
      choices: [
        { text: 'Here the order of the letters counts', why: 'So counting letters is not enough.', right: true },
        { text: 'Here the letters must be neighbours', why: 'Others may stand between them.' },
        { text: 'There is none', why: '`ba` contains all letters of `ab`, but not in order.' }
      ]
    },
    {
      q: 'How long can the way back be?',
      choices: [
        { text: 'As long as the window', why: 'It stops at the best start.', right: true },
        { text: 'Always as long as $t$', why: 'Other letters may stand between.' },
        { text: 'Always back to the start of $s$', why: 'It stops as soon as $t$ is matched.' }
      ]
    },
    {
      q: 'How many windows are compared at most?',
      choices: [
        { text: 'About $n$', why: 'Each one starts further right than the one before.', right: true },
        { text: 'About $n^2$', why: 'For each start only one window is looked at.' },
        { text: 'As many as $t$ has letters', why: 'It depends on $s$.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^2)$',
    timeExplain: 'At most $n$ windows, each with a way forth and back. For usual texts it is much less.',
    space: '$O(1)$',
    spaceExplain: 'A few numbers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/minimum-window-subsequence',
    blog: null
  }
};
