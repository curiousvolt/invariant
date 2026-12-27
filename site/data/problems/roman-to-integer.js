const tiles = (list) => list.map((val, id) => ({ id, val }));

// One labelled row under the stage.
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label.slice(0, 6)}${id}`, val })), active });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'roman-to-integer',
  topic: 'strings',
  title: 'Roman to Integer',
  summary: 'Turn a Roman number such as `MCMXCIV` into an ordinary number.',
  defaultInput: { s: 'MCMXCIV' },
  extraInputs: [{ s: 'I' }, { s: 'IV' }, { s: 'LVIII' }],
  makeInput() {
    const marks = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
    for (;;) {
      let x = 4 + Math.floor(Math.random() * 2990);
      let s = '';
      for (const [v, m] of marks) while (x >= v) {
        s += m;
        x -= v;
      }
      if (s.length >= 3 && s.length <= 8) return { s };
    }
  },
  expected({ s }) {
    const pairs = { CM: 900, CD: 400, XC: 90, XL: 40, IX: 9, IV: 4 };
    const one = { M: 1000, D: 500, C: 100, L: 50, X: 10, V: 5, I: 1 };
    let total = 0;
    for (let i = 0; i < s.length; ) {
      const two = pairs[s.slice(i, i + 2)];
      total += two || one[s[i]];
      i += two ? 2 : 1;
    }
    return total;
  },
  cppTest: [
    'int main() {',
    '  auto write = [](int x) {',
    '    vector<pair<int, string>> t = {{1000, "M"}, {900, "CM"}, {500, "D"}, {400, "CD"}, {100, "C"}, {90, "XC"}, {50, "L"}, {40, "XL"}, {10, "X"}, {9, "IX"}, {5, "V"}, {4, "IV"}, {1, "I"}};',
    '    string s;',
    '    for (auto& p : t) while (x >= p.first) { s += p.second; x -= p.first; }',
    '    return s;',
    '  };',
    '  if (romanToInt("MCMXCIV") != 1994 || romanToInt("LVIII") != 58 || romanToInt("I") != 1) return 1;',
    '  for (int x = 1; x < 4000; ++x) if (romanToInt(write(x)) != x) return 1;',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A reader of Roman numbers needs only one rule and one glance at the next letter.',
    uses: [
      { title: 'Clock faces and books', detail: 'Roman numbers still count hours on clocks and the first pages of many books.' },
      { title: 'Peeking ahead', detail: 'Many readers of text work the same way: what a sign means depends on the one that follows it.' }
    ]
  },
  story: {
    title: 'Small before large means minus',
    text: 'Usually the letters go from large to small, and you add them. When a smaller letter stands before a larger one, it is taken away: `IV` is $5 - 1$ and `CM` is $1000 - 100$. That keeps numbers short. $9$ is `IX` instead of `VIIII`.'
  },
  guessFirst: {
    question: 'What is `XIX`?',
    choices: ['$21$', '$19$', '$11$'],
    correctIndex: 1,
    explanation: '`X` is $10$. Then `I` stands before a larger `X`, so it counts as minus $1$, and the last `X` adds $10$. That makes $10 - 1 + 10 = 19$.'
  },
  onlyOneNote: 'Reading letter by letter with one look ahead is already as short as it gets: every letter must be read once.',
  approaches: [
    {
      id: 'look-ahead',
      name: 'Look at the next letter',
      wasteful: null,
      idea: 'Walk through the letters. If the next letter is worth more, take this one away. Otherwise add it.',
      hasCallStack: false,
      pseudo: [
        'value = map from I, V, X, L, C, D, M to 1, 5, 10, 50, 100, 500, 1000',
        'total = 0',
        'for i from 0 to length of s - 1:',
        '  now = value[s[i]]',
        '  if i + 1 < length of s and now < value[s[i + 1]]:',
        '    total = total - now',
        '  else:',
        '    total = total + now',
        'return total'
      ],
      cpp: [
        '#include <string>',
        '#include <vector>',
        '#include <unordered_map>',
        'using namespace std;',
        '',
        'int romanToInt(const string& s) {',
        '    unordered_map<char, int> value = {{\'I\', 1}, {\'V\', 5}, {\'X\', 10}, {\'L\', 50}, {\'C\', 100}, {\'D\', 500}, {\'M\', 1000}};',
        '    int total = 0;',
        '    for (int i = 0; i < (int)s.size(); i++) {',
        '        int now = value[s[i]];',
        '        if (i + 1 < (int)s.size() && now < value[s[i + 1]]) {',
        '            total -= now;',
        '        } else {',
        '            total += now;',
        '        }',
        '    }',
        '    return total;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: '`VI` is $6$ and `IV` is $4$. The letters are the same. What makes the difference?',
          answer: 'The order. A small letter before a larger one is taken away.',
          choices: [
            { text: 'Whether the smaller letter stands before the larger one', why: 'Before means minus, after means plus.', right: true },
            { text: 'How many letters there are', why: 'Both have two.' },
            { text: 'The value of the letters', why: 'The values are the same in both.' }
          ],
          code: ['add the letters, but take a letter away if a larger one follows it'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Go through the letters from left to right, and add or take away the value of each.',
          choices: [
            { text: 'One letter at a time, from left to right', why: 'Each letter changes the total exactly once.', right: true },
            { text: 'Two letters at a time', why: 'Most letters stand for themselves.' },
            { text: 'Reading the whole number again for each letter', why: 'One pass is enough.' }
          ],
          code: ['total = 0', 'for each letter from left to right:', '  change the total by its value'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You stand on a letter. What do you have to look at before you can count it?',
          answer: 'The letter after it.',
          choices: [
            { text: 'The next letter', why: 'Only a larger next letter turns plus into minus.', right: true },
            { text: 'The letter before it', why: 'By then its own sign would be fixed too late.' },
            { text: 'The last letter', why: 'It has no influence on letters far away from it.' }
          ],
          code: ['total = 0', 'for each letter from left to right:', '  if the next letter is worth more, take this one away', '  else add it'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How do you get from a letter to its value?',
          answer: 'With a small map: `I` to $1$, `V` to $5$, `X` to $10$, and so on.',
          choices: [
            { text: 'With a map from letter to value', why: 'Seven entries, and each look-up is one step.', right: true },
            { text: 'From its place in the alphabet', why: 'The values do not follow the alphabet.' },
            { text: 'By counting the letters', why: 'Two different letters can both appear once.' }
          ],
          code: ['value = map from I, V, X, L, C, D, M to 1, 5, 10, 50, 100, 500, 1000', 'total = 0', 'for i from 0 to length of s - 1:', '  now = value[s[i]]', '  if the next letter is worth more, take this one away', '  else add it'],
          added: [0, 2, 3]
        },
        {
          label: '5. The decision (condition)',
          question: 'In `XXV` you stand on the first `X`. The next letter is an `X` as well. Plus or minus?',
          answer: 'Plus. Only a strictly larger letter turns it into minus.',
          choices: [
            { text: 'Plus', why: 'The next letter is equal, not larger.', right: true },
            { text: 'Minus', why: '`XX` would then be $0$ instead of $20$.' },
            { text: 'It does not count', why: 'Every letter counts.' }
          ],
          code: ['value = map from I, V, X, L, C, D, M to 1, 5, 10, 50, 100, 500, 1000', 'total = 0', 'for i from 0 to length of s - 1:', '  now = value[s[i]]', '  if i + 1 < length of s and now < value[s[i + 1]]:', '    total = total - now', '  else:', '    total = total + now', 'return total'],
          added: [4, 5, 6, 7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What happens at the last letter?',
          answer: 'There is no next letter, so it is always added. The check `i + 1 < length` must come first.',
          choices: [
            { text: 'It is always added', why: 'Nothing larger can follow it.', right: true },
            { text: 'It is always taken away', why: '`V` alone would then be $-5$.' },
            { text: 'It is compared with the first letter', why: 'Letters do not wrap around.' }
          ],
          code: ['value = map from I, V, X, L, C, D, M to 1, 5, 10, 50, 100, 500, 1000', 'total = 0', 'for i from 0 to length of s - 1:', '  now = value[s[i]]', '  if i + 1 < length of s and now < value[s[i + 1]]:', '    total = total - now', '  else:', '    total = total + now', 'return total'],
          added: [4, 7]
        }
      ],
      generateSteps({ s }) {
        const value = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
        const letters = [...s];
        const steps = [];
        const parts = [];
        let total = 0;
        const push = (o) => steps.push({
          items: tiles(letters), special: Object.fromEntries(letters.map((c, i) => [i, `${value[c]}`])),
          sorted: letters.map((_, i) => i).filter((i) => i < parts.length), trays: [tray('added or taken away', parts)], vars: { total }, ...o
        });
        push({ say: `Read ${s} from left to right. The value of each letter is written below it.`, pseudoLine: [0, 1], cppLine: [6, 7] });
        let asks = 0;
        letters.forEach((c, i) => {
          const now = value[c];
          const next = i + 1 < letters.length ? value[letters[i + 1]] : 0;
          const minus = now < next;
          if (asks < 3 && (minus || (i > 0 && asks < 1) || i === letters.length - 1)) {
            asks++;
            push({
              say: next ? `This is ${c}, worth ${now}. The next letter is ${letters[i + 1]}, worth ${next}.` : `This is ${c}, worth ${now}. It is the last letter.`, vars: { total, now }, active: [i], compare: next ? [i, i + 1] : [i], pseudoLine: 3, cppLine: 9,
              ask: ask(`The total is ${total}. You are on ${c}, worth ${now}, and ${next ? `${letters[i + 1]}, worth ${next}, comes next` : 'nothing follows'}. What is the new total?`,
                [`${total + now}`, minus ? `${letters[i + 1]} is worth more, so ${c} is taken away.` : 'Nothing larger follows, so it is added.', !minus],
                [`${total - now}`, minus ? 'A larger letter follows, so this one is taken away.' : `Take a letter away only if a larger one comes right after it.`, minus],
                [`${total}`, 'Every letter changes the total.'])
            });
          }
          total += minus ? -now : now;
          parts.push(minus ? `-${now}` : `+${now}`);
          push(minus ? { say: `${letters[i + 1]} is worth more than ${c}. Take ${now} away: the total is ${total}.`, vars: { total, now }, active: [i], pseudoLine: [4, 5], cppLine: [10, 11] } : { say: `${next ? `${letters[i + 1]} is not worth more than ${c}` : 'Nothing follows'}. Add ${now}: the total is ${total}.`, vars: { total, now }, active: [i], pseudoLine: [6, 7], cppLine: [12, 13] });
        });
        push({ say: `${s} is ${total}.`, pseudoLine: 8, cppLine: 16, result: total });
        return steps;
      }
    }
  ],
  slips: [
    'Looking at the next letter without checking that there is one.',
    'Taking a letter away when the next one is equal. Only a larger one counts.',
    'Believing that the total never gets below zero on the way. In `IV` it is $-1$ for a moment, and that is fine.'
  ],
  quiz: [
    {
      q: 'What is `XLII`?',
      choices: [
        { text: '$42$', why: '50 minus 10, plus 1, plus 1.', right: true },
        { text: '$62$', why: 'The X stands before the larger L, so it is taken away.' },
        { text: '$38$', why: 'The two I stand after the larger letter, so they are added.' }
      ]
    },
    {
      q: 'What is `CD`?',
      choices: [
        { text: '$400$', why: '500 minus 100.', right: true },
        { text: '$600$', why: 'That is DC.' },
        { text: '$500$', why: 'The C counts too.' }
      ]
    },
    {
      q: 'Which letters of `MMXXIV` are taken away?',
      choices: [
        { text: 'Only the `I`', why: 'Only the I has a larger letter right after it.', right: true },
        { text: 'The `I` and both `X`', why: 'After the last X comes I, which is smaller.' },
        { text: 'None', why: 'IV is 4, not 6.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each of the $n$ letters is read once, with one look at the next.',
    space: '$O(1)$',
    spaceExplain: 'The map always has seven entries.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/roman-to-integer',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/strings/roman-to-integer'
  }
};
