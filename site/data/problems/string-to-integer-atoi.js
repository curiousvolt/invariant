const tiles = (list) => list.map((val, id) => ({ id, val }));

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'string-to-integer-atoi',
  topic: 'strings',
  title: 'String to Integer (atoi)',
  summary: 'Read a whole number from the start of a text. Skip spaces, allow one sign, take the digits, and stop at the first other character. If the number does not fit into $32$ bits, return the nearest one that does.',
  defaultInput: { s: '  -042abc' },
  extraInputs: [{ s: '' }, { s: 'x7' }, { s: '+-5' }, { s: '99999999999' }, { s: '-2147483649' }, { s: '2147483647' }],
  makeInput() {
    const digits = (n) => Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join('');
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    return { s: pick(['', '', ' ', '  ']) + pick(['', '', '-', '+']) + digits(1 + Math.floor(Math.random() * 4)) + pick(['', '', 'ab', ' 9', '.5', '-1']) };
  },
  expected({ s }) {
    const m = /^ *([+-]?\d+)/.exec(s);
    return m ? Math.max(-2147483648, Math.min(2147483647, Number(m[1]))) + 0 || 0 : 0;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <climits>',
    'int main() {',
    '  vector<pair<string, int>> fixed = {{"42", 42}, {"   -042", -42}, {"1337c0d3", 1337}, {"0-1", 0}, {"words and 987", 0}, {"", 0}, {"   ", 0}, {"+", 0}, {"+-12", 0}, {"-", 0}, {"2147483647", INT_MAX}, {"2147483648", INT_MAX}, {"-2147483648", INT_MIN}, {"-2147483649", INT_MIN}, {"99999999999999999999999", INT_MAX}, {"-99999999999999999999999", INT_MIN}, {"00000000000000000012", 12}, {"3.14", 3}, {"+1", 1}};',
    '  for (auto& f : fixed) if (readNumber(f.first) != f.second) return 1;',
    '  for (int t = 0; t < 2000; ++t) {',
    '    long long v = ((long long)rand() * 7 + rand() % 7) - 7000000000LL;',
    '    string s = string(rand() % 3, \' \') + to_string(v) + (rand() % 2 ? "x1" : "");',
    '    long long want = v > INT_MAX ? INT_MAX : v < INT_MIN ? INT_MIN : v;',
    '    if (readNumber(s) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'People type numbers with spaces, signs and stray letters. This is the careful reader that makes sense of them.',
    uses: [
      { title: 'Reading a form', detail: 'A field may hold `  42 kg`. The program wants the $42$ and must not trip over the rest.' },
      { title: 'Reading a command', detail: 'In `jump -3 left`, the reader takes the number and leaves the word for the next part.' }
    ]
  },
  story: {
    title: 'A machine that never looks back',
    text: 'The reader goes through three moods: skipping spaces, looking for a sign, collecting digits. It only ever moves forward. Once it collects digits, a space or a sign means "the end", although the same signs were fine a moment earlier. So what a character means depends on the mood.'
  },
  guessFirst: {
    question: 'What does this reader make of `12-3`?',
    choices: ['$9$', '$12$', '$123$'],
    correctIndex: 1,
    explanation: 'It is not a calculator. After the digits $1$ and $2$ comes something that is no digit, so it stops there.'
  },
  onlyOneNote: 'Every character has to be looked at once, in order. There is no slower or faster idea to compare, the difficulty lies in the cases.',
  approaches: [
    {
      id: 'three-parts',
      name: 'Spaces, sign, digits',
      wasteful: null,
      idea: 'Skip the spaces, note a sign if there is one, then collect digits: the number so far times $10$ plus the new digit. Before it grows too large, stop and return the limit.',
      hasCallStack: false,
      pseudo: [
        'i = 0',
        'while i < length of s and s[i] is a space:',
        '  i = i + 1',
        'sign = 1',
        'if i < length of s and s[i] is + or -:',
        '  if s[i] is -:',
        '    sign = -1',
        '  i = i + 1',
        'number = 0',
        'while i < length of s and s[i] is a digit:',
        '  number = number * 10 + digit of s[i]',
        '  if sign * number > 2147483647:',
        '    return 2147483647',
        '  if sign * number < -2147483648:',
        '    return -2147483648',
        '  i = i + 1',
        'return sign * number'
      ],
      cpp: [
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int readNumber(const string& s) {',
        '    int n = s.size();',
        '    int i = 0;',
        '    while (i < n && s[i] == \' \') {',
        '        i++;',
        '    }',
        '    int sign = 1;',
        '    if (i < n && (s[i] == \'+\' || s[i] == \'-\')) {',
        '        if (s[i] == \'-\') {',
        '            sign = -1;',
        '        }',
        '        i++;',
        '    }',
        '    long long number = 0;',
        '    while (i < n && s[i] >= \'0\' && s[i] <= \'9\') {',
        '        number = number * 10 + (s[i] - \'0\');',
        '        if (sign * number > 2147483647LL) {',
        '            return 2147483647;',
        '        }',
        '        if (sign * number < -2147483648LL) {',
        '            return -2147483647 - 1;',
        '        }',
        '        i++;',
        '    }',
        '    return sign * number;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'In which order can the parts of the text come?',
          answer: 'First spaces, then at most one sign, then digits. Whatever follows is ignored.',
          choices: [
            { text: 'Spaces, one sign, digits, anything', why: 'Each part may be missing, but the order is fixed.', right: true },
            { text: 'Digits, sign, spaces', why: 'A sign after the digits ends the number.' },
            { text: 'In any order', why: '`4 2` is $4$, not $42$.' }
          ],
          code: ['skip spaces, read a sign, read digits, stop at anything else'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which parts need a loop?',
          answer: 'The spaces and the digits, because there can be many. The sign comes at most once.',
          choices: [
            { text: 'The spaces and the digits', why: 'Both can be of any length.', right: true },
            { text: 'Only the digits', why: 'There can be more than one space in front.' },
            { text: 'All three', why: 'Two signs in a row are not a number.' }
          ],
          code: ['while there is a space: go on', 'if there is a sign: note it and go on', 'while there is a digit: add it to the number'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The number so far is $42$, and the next digit is $7$. What is the new number?',
          answer: '$42 \\times 10 + 7 = 427$.',
          choices: [
            { text: '$42 \\times 10 + 7$', why: 'The old digits move one place to the left, and the new one takes the last place.', right: true },
            { text: '$42 + 7$', why: 'That loses the place of the digits.' },
            { text: '$7 \\times 100 + 42$', why: 'That puts the new digit at the front.' }
          ],
          code: ['while there is a space: go on', 'if there is a sign: note it and go on', 'while there is a digit:', '  number = number * 10 + digit'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you have to remember on the way?',
          answer: 'The position, the sign, and the number so far.',
          choices: [
            { text: 'The position, the sign and the number so far', why: 'The sign is used only at the end or for the limit.', right: true },
            { text: 'All digits in a list', why: 'The number so far already holds them.' },
            { text: 'How many spaces there were', why: 'They do not change the number.' }
          ],
          code: ['i = 0', 'while i < length of s and s[i] is a space:', '  i = i + 1', 'sign = 1', 'if i < length of s and s[i] is + or -:', '  if s[i] is -:', '    sign = -1', '  i = i + 1', 'number = 0', 'while i < length of s and s[i] is a digit:', '  number = number * 10 + digit of s[i]'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
        },
        {
          label: '5. The decision (condition)',
          question: 'The text is `+-5`. What does the reader do after the plus?',
          answer: 'It expects a digit and finds a minus. So there are no digits, and the answer is $0$.',
          choices: [
            { text: 'It finds no digit and returns $0$', why: 'Only one sign is allowed.', right: true },
            { text: 'It returns $-5$', why: 'The minus is already the second sign.' },
            { text: 'It returns $5$', why: 'The minus stands in the way of the digit.' }
          ],
          code: ['i = 0', 'while i < length of s and s[i] is a space:', '  i = i + 1', 'sign = 1', 'if i < length of s and s[i] is + or -:', '  if s[i] is -:', '    sign = -1', '  i = i + 1', 'number = 0', 'while i < length of s and s[i] is a digit:', '  number = number * 10 + digit of s[i]', 'return sign * number'],
          added: [11]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The text has $50$ digits. Why is it not enough to check the limit at the very end?',
          answer: 'The number would long have grown past what the machine can store. Check after each digit.',
          choices: [
            { text: 'The number would overflow on the way', why: 'After each digit it is at most ten times too large, and that still fits into 64 bits.', right: true },
            { text: 'The loop would run too long', why: 'Fifty rounds are quick.' },
            { text: 'The sign would be lost', why: 'The sign is stored on its own.' }
          ],
          code: ['i = 0', 'while i < length of s and s[i] is a space:', '  i = i + 1', 'sign = 1', 'if i < length of s and s[i] is + or -:', '  if s[i] is -:', '    sign = -1', '  i = i + 1', 'number = 0', 'while i < length of s and s[i] is a digit:', '  number = number * 10 + digit of s[i]', '  if sign * number > 2147483647:', '    return 2147483647', '  if sign * number < -2147483648:', '    return -2147483648', '  i = i + 1', 'return sign * number'],
          added: [11, 12, 13, 14]
        }
      ],
      generateSteps({ s }) {
        const chars = [...s];
        const steps = [];
        const n = chars.length;
        let i = 0;
        let sign = 1;
        let number = 0;
        let asks = 0;
        const kind = (c) => (c === undefined ? 'nothing' : c === ' ' ? 'a space' : c);
        const push = (o) => steps.push({
          items: tiles(chars.map((c) => (c === ' ' ? '␣' : c))), pointers: i < n ? { i } : {}, sorted: chars.map((_, k) => k).filter((k) => k < i),
          vars: { i, sign, number }, ...o
        });
        push({ say: n ? `Read a number from the start of "${s}". The sign ␣ stands for a space.` : 'The text is empty.', pseudoLine: 0, cppLine: 6 });
        while (i < n && chars[i] === ' ') {
          i++;
          push({ say: 'A space in front. Skip it.', pseudoLine: [1, 2], cppLine: [7, 8], active: [i - 1] });
        }
        if (i < n && (chars[i] === '+' || chars[i] === '-')) {
          if (chars[i] === '-') sign = -1;
          i++;
          push({ say: sign < 0 ? 'A minus: note that the number is negative.' : 'A plus: the number is positive.', pseudoLine: [3, 4, 5, 6, 7], cppLine: [10, 11, 12, 13, 15], active: [i - 1] });
        }
        const askNow = (q) => {
          asks++;
          push({ say: `The number so far is ${number}. The next character is ${kind(chars[i])}.`, pseudoLine: [9, 10], cppLine: [18, 19], active: i < n ? [i] : [], ask: q });
        };
        const from = i;
        while (i < n && /\d/.test(chars[i])) {
          const d = Number(chars[i]);
          if (asks < 2 && i > from) {
            askNow(ask(`The number so far is ${number}, and the next character is ${d}. What is the number now?`,
              [`${number * 10 + d}`, `${number} times 10, plus ${d}.`, true],
              [`${number + d}`, 'Adding alone does not move the old digits to the left.'],
              [`${number * 10}`, 'The new digit is missing.'],
              [`${number}`, 'A digit always belongs to the number, also a 0.'],
              [`${number * 10 + d + 1}`, 'One too many.']));
          }
          number = number * 10 + d;
          push({ say: `The digit ${d}: the number is now ${number}.`, pseudoLine: [9, 10], cppLine: [18, 19], active: [i] });
          if (sign * number > 2147483647 || sign * number < -2147483648) {
            const lim = sign > 0 ? 2147483647 : -2147483648;
            push({ say: `${sign * number} does not fit into 32 bits. Return the limit ${lim}.`, ...(sign > 0 ? { pseudoLine: [11, 12], cppLine: [20, 21] } : { pseudoLine: [13, 14], cppLine: [23, 24] }), active: [i], result: lim });
            return steps;
          }
          i++;
        }
        const answer = sign * number + 0 || 0;
        askNow(ask(`The number so far is ${number}, the sign is ${sign < 0 ? 'minus' : 'plus'}, and next comes ${kind(chars[i])}. What now?`,
          [`Stop and return ${answer}`, i < n ? 'It is not a digit, so the number ends here.' : 'The text has ended.', true],
          ['Skip it and read on', i < n ? 'After the number has begun, everything else ends it.' : 'There is nothing left to read.'],
          ['Return an error', 'The text may go on with anything. The number read so far counts.']));
        push({ say: i === from ? 'There are no digits at this place, so the answer is 0.' : `The number has ended. The answer is ${answer}.`, pseudoLine: 16, cppLine: 28, result: answer });
        return steps;
      }
    }
  ],
  slips: [
    'Allowing spaces after the sign, or a second sign.',
    'Checking the limit only at the end, when the number has already overflowed.',
    'Treating a character as its digit. The character `7` has the code $55$, so subtract the code of `0` first.'
  ],
  quiz: [
    {
      q: 'What is the result for `words 12`?',
      choices: [
        { text: '$0$', why: 'The first character is no space, no sign and no digit.', right: true },
        { text: '$12$', why: 'The number must stand at the start.' },
        { text: '$-1$', why: '"No number" is answered with 0 here.' }
      ]
    },
    {
      q: 'What is the result for `007`?',
      choices: [
        { text: '$7$', why: 'Zeros in front change nothing: 0, 0, 7.', right: true },
        { text: '$0$', why: 'A zero is a digit like any other and does not stop the reading.' },
        { text: '$700$', why: 'The order of the digits stays.' }
      ]
    },
    {
      q: 'What is the result for `-3000000000`?',
      choices: [
        { text: '$-2147483648$', why: 'It is below the smallest 32-bit number, so that one is returned.', right: true },
        { text: '$-3000000000$', why: 'It does not fit into 32 bits.' },
        { text: '$2147483647$', why: 'That is the limit on the other side.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each character is read at most once.',
    space: '$O(1)$',
    spaceExplain: 'Position, sign and number.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/string-to-integer-atoi',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/strings/string-to-integer-atoi'
  }
};
