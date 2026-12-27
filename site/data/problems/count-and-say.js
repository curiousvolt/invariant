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
  slug: 'count-and-say',
  topic: 'advanced-strings',
  title: 'Count and Say',
  summary: 'The first line is `1`. Each next line reads the one before aloud: `1` is "one 1", so the next line is `11`. That is "two 1s", so `21` follows, then `1211`. What is the $n$-th line?',
  defaultInput: { n: 5 },
  extraInputs: [{ n: 1 }, { n: 2 }, { n: 6 }],
  makeInput() {
    return { n: 3 + Math.floor(Math.random() * 4) };
  },
  expected({ n }) {
    let s = '1';
    for (let k = 1; k < n; k++) s = s.replace(/(.)\1*/g, (g) => `${g.length}${g[0]}`);
    return s;
  },
  cppTest: [
    'int main() {',
    '  string s = "1";',
    '  for (int n = 1; n <= 25; ++n) {',
    '    if (countAndSay(n) != s) return 1;',
    '    string t;',
    '    for (size_t i = 0; i < s.size();) {',
    '      size_t j = i;',
    '      while (j < s.size() && s[j] == s[i]) ++j;',
    '      t += to_string(j - i) + s[i];',
    '      i = j;',
    '    }',
    '    s = t;',
    '  }',
    '  return countAndSay(4) == "1211" && countAndSay(6) == "312211" ? 0 : 1;',
    '}'
  ],
  whyCare: {
    hook: '`1`, `11`, `21`, `1211`, `111221`. Read each line aloud and you will hear the next one.',
    uses: [
      { title: 'Making files smaller', detail: '"$30$ white dots, then $5$ black ones" is shorter than $35$ single dots. Old fax machines did just this.' },
      { title: 'Reading in groups', detail: 'Many tasks split a text into runs of equal signs, and this is the basic move.' }
    ]
  },
  story: {
    title: 'Walk from group to group',
    text: 'A line consists of groups of equal digits. Stand at the first digit of a group and look how far it goes. Write down how many there are and which digit it is. Then jump behind the group and do the same again. When the line is finished, you have the next line. Do this $n - 1$ times, starting with `1`.'
  },
  guessFirst: {
    question: 'What follows after `1211`?',
    choices: ['`1121`', '`111221`', '`12112`'],
    correctIndex: 1,
    explanation: 'One 1, one 2, two 1s: `11`, `12`, `21`.'
  },
  onlyOneNote: 'There is no known shortcut that jumps straight to line $n$. You have to build the lines one after another.',
  approaches: [
    {
      id: 'read-aloud',
      name: 'Read the groups aloud',
      wasteful: null,
      idea: 'Build each line from the one before: for each group of equal digits, write its length and then the digit.',
      hasCallStack: false,
      pseudo: [
        'procedure countAndSay(n):',
        '  line = "1"',
        '  repeat n - 1 times:',
        '    next = empty text',
        '    i = 0',
        '    while i < length of line:',
        '      j = i',
        '      while j < length of line and line[j] == line[i]:',
        '        j = j + 1',
        '      append j - i to next',
        '      append line[i] to next',
        '      i = j',
        '    line = next',
        '  return line'
      ],
      cpp: [
        '#include <string>',
        'using namespace std;',
        '',
        'string countAndSay(int n) {',
        '    string line = "1";',
        '    for (int round = 1; round < n; round++) {',
        '        string next = "";',
        '        int i = 0;',
        '        while (i < (int)line.size()) {',
        '            int j = i;',
        '            while (j < (int)line.size() && line[j] == line[i]) {',
        '                j++;',
        '            }',
        '            next += to_string(j - i);',
        '            next += line[i];',
        '            i = j;',
        '        }',
        '        line = next;',
        '    }',
        '    return line;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How do you get the next line?',
          answer: 'Read the present one in groups of equal digits: how many, and which.',
          choices: [
            { text: 'For each group write its length, then its digit', why: 'That is reading aloud.', right: true },
            { text: 'Count how often each digit occurs in the whole line', why: 'Groups count, not totals. `1211` has two groups of 1.' },
            { text: 'Put a digit in front of the line', why: 'The whole line is written anew.' }
          ],
          code: ['next line = for each group of equal digits: its length, then the digit'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Turn one line into the next, $n - 1$ times.',
          choices: [
            { text: 'Start with `1` and read aloud $n - 1$ times', why: 'The first line is given.', right: true },
            { text: 'Read aloud $n$ times', why: 'That gives line $n + 1$.' },
            { text: 'Read the line aloud until it no longer changes', why: 'It grows and grows.' }
          ],
          code: ['line = "1"', 'repeat n - 1 times: replace the line by what you hear when reading it'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What happens inside one line?',
          answer: 'Find the end of the group, write two things, jump behind it.',
          choices: [
            { text: 'Count equal digits, write number and digit, go on after the group', why: 'So each digit is looked at only once or twice.', right: true },
            { text: 'Write number and digit for each single digit', why: '`11` would become `1111` and not `21`.' },
            { text: 'Compare the first and the last digit', why: 'Groups can stand anywhere.' }
          ],
          code: ['line = "1"', 'repeat n - 1 times:', '  for each group of equal digits: append its length and its digit to next', '  line = next'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which places do you need inside a line?',
          answer: 'The start $i$ of the group and a place $j$ that runs to its end.',
          choices: [
            { text: '`i` and `j`', why: 'The length of the group is $j - i$.', right: true },
            { text: 'Only `i`', why: 'You would not know where the group ends.' },
            { text: 'The places of all groups', why: 'You handle one group after another.' }
          ],
          code: ['procedure countAndSay(n):', '  line = "1"', '  repeat n - 1 times:', '    next = empty text', '    i = 0', '    while i < length of line:', '      j runs to the end of the group; append j - i and the digit; i = j', '    line = next', '  return line'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does the group end?',
          answer: 'At a different digit or at the end of the line.',
          choices: [
            { text: 'When `line[j]` differs from `line[i]`, or `j` has passed the last digit', why: 'Test the end first, or you read outside the text.', right: true },
            { text: 'After three digits', why: 'Here groups never get longer, but the code should not rely on it.' },
            { text: 'At the next `1`', why: 'Any different digit ends it.' }
          ],
          code: ['procedure countAndSay(n):', '  line = "1"', '  repeat n - 1 times:', '    next = empty text', '    i = 0', '    while i < length of line:', '      j = i', '      while j < length of line and line[j] == line[i]:', '        j = j + 1', '      append j - i to next', '      append line[i] to next', '      i = j', '    line = next', '  return line'],
          added: [6, 7, 8, 9, 10, 11]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: '$n$ is $1$. What happens?',
          answer: 'Nothing is repeated, and `1` is the answer.',
          choices: [
            { text: 'The answer is `1`', why: 'The loop runs $n - 1 = 0$ times.', right: true },
            { text: 'The answer is `11`', why: 'That is line $2$.' },
            { text: 'There is no answer', why: 'The first line is given.' }
          ],
          code: ['procedure countAndSay(n):', '  line = "1"', '  repeat n - 1 times:', '    next = empty text', '    i = 0', '    while i < length of line:', '      j = i', '      while j < length of line and line[j] == line[i]:', '        j = j + 1', '      append j - i to next', '      append line[i] to next', '      i = j', '    line = next', '  return line'],
          added: [1, 2]
        }
      ],
      generateSteps({ n }) {
        let line = '1';
        const steps = [];
        let asks = 0;
        let no = 1;
        let next = '';
        const push = (o, hot = [], done = []) => steps.push({ items: tiles([...line]), active: hot, sorted: done, trays: [tray('next line', [...next])], vars: { line: no }, ...o });
        push({ say: 'Line 1 is 1.', pseudoLine: 1, cppLine: 4 });
        for (no = 1; no < n; no++) {
          next = '';
          push({ say: `Read line ${no} aloud: ${line}.`, pseudoLine: [2, 3, 4], cppLine: [5, 6, 7] });
          const groups = line.match(/(.)\1*/g);
          let i = 0;
          groups.forEach((g, k) => {
            const hot = [...g].map((_, d) => i + d);
            if (asks < 3 && no > 1 && (g.length > 1 || k === 0)) {
              asks++;
              push({ say: 'The next group is marked.', pseudoLine: [5, 6, 7, 8], cppLine: [8, 9, 10, 11], ask: ask(`The group is ${g}. What do you write?`, [`${g.length}${g[0]}`, `${g.length} times the digit ${g[0]}.`, true], [`${g[0]}${g.length}`, 'First how many, then which digit.'], [g + g[0], 'Write the length and the digit.'], [`${g.length + 1}${g[0]}`, 'Count the digits of the group.'], [`${g[0]}`, 'Write the length too.']) }, hot);
            }
            next += `${g.length}${g[0]}`;
            push({ say: `${g.length} times the ${g[0]}: write ${g.length}${g[0]}.`, pseudoLine: [9, 10, 11], cppLine: [13, 14, 15] }, hot);
            i += g.length;
          });
          line = next;
          next = '';
          steps.push({ items: tiles([...line]), trays: [tray('next line', [])], vars: { line: no + 1 }, say: `Line ${no + 1} is ${line}.`, pseudoLine: 12, cppLine: 17 });
        }
        no = n;
        push({ say: `Line ${n} is ${line}.`, pseudoLine: 13, cppLine: 19, result: line });
        return steps;
      }
    }
  ],
  slips: [
    'Counting a digit in the whole line instead of in its group.',
    'Writing the digit first and then the number.',
    'Forgetting the last group of the line.'
  ],
  quiz: [
    {
      q: 'Can a line contain the digit $4$?',
      choices: [
        { text: 'It cannot', why: 'That would need four equal digits in a row. Then two neighbouring groups of the line before would have the same digit, but such groups are one.', right: true },
        { text: 'It can, from line $10$ on', why: 'Groups never get longer than $3$.' },
        { text: 'Only if $n$ is a multiple of $4$', why: 'The line number does not matter.' }
      ]
    },
    {
      q: 'What does the line `22` become?',
      choices: [
        { text: '`22`', why: 'Two 2s: this line reads itself.', right: true },
        { text: '`44`', why: 'Write the number and the digit, do not multiply.' },
        { text: '`1212`', why: 'The two digits form one group.' }
      ]
    },
    {
      q: 'How long do the lines get?',
      choices: [
        { text: 'Each is about $1.3$ times as long as the one before', why: 'So line $30$ already has thousands of digits.', right: true },
        { text: 'Each has one digit more', why: 'They grow much faster.' },
        { text: 'They stay below $10$ digits', why: 'Line $8$ has $10$ digits already.' }
      ]
    }
  ],
  cost: {
    time: '$O(\\text{length of all lines})$',
    timeExplain: 'Each line is read once. The lines grow by about $30$ percent each time.',
    space: '$O(\\text{length of the last line})$',
    spaceExplain: 'Only the present and the next line are kept.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/count-and-say',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/strings/count-and-say'
  }
};
