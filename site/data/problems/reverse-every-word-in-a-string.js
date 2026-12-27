// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure reverseWords(s):',
  '  answer = empty, end = length of s - 1',
  '  while end >= 0:',
  '    if s[end] is a space:',
  '      end = end - 1',
  '    else:',
  '      start = end',
  '      while start > 0 and s[start - 1] is no space:',
  '        start = start - 1',
  '      if answer is not empty: add one space',
  '      add the word from start to end, then end = start - 1',
  '  return answer'
];

export default {
  slug: 'reverse-every-word-in-a-string',
  topic: 'advanced-strings',
  title: 'Reverse every word in a string',
  summary: 'A text consists of words with spaces between them. Turn the order of the words around: the last word comes first. The letters inside a word stay in order. The answer has no spaces at its ends and exactly one between two words, even if the text has more.',
  defaultInput: { s: ' we  like tea' },
  extraInputs: [{ s: 'a' }, { s: 'hi ' }, { s: '  go up' }, { s: 'one two' }],
  makeInput() {
    const words = ['sun', 'is', 'up', 'we', 'go', 'on', 'a', 'red'].sort(() => Math.random() - 0.5).slice(0, 2 + Math.floor(Math.random() * 2));
    const gap = () => ' '.repeat(1 + Math.floor(Math.random() * 2));
    return { s: (Math.random() < 0.5 ? ' ' : '') + words.reduce((text, w) => text + gap() + w) + (Math.random() < 0.5 ? ' ' : '') };
  },
  expected({ s }) {
    return s.split(' ').filter(Boolean).reverse().join(' ');
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <sstream>',
    '#include <vector>',
    'int main() {',
    '  for (int t = 0; t < 3000; ++t) {',
    '    string s;',
    '    int n = rand() % 15;',
    '    for (int i = 0; i < n; ++i) s += "ab  "[rand() % 4];',
    '    stringstream in(s);',
    '    vector<string> words;',
    '    string w, want;',
    '    while (in >> w) words.push_back(w);',
    '    for (int i = (int)words.size() - 1; i >= 0; --i) want += (want.empty() ? "" : " ") + words[i];',
    '    if (reverseWords(s) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The idea is easy, the spaces are not. Spaces at the front, at the end, two in a row: can your loop handle all of them?',
    uses: [
      { title: 'Taking text apart', detail: 'Finding where a word starts and ends is the first step of every program that reads commands or code.' },
      { title: 'Names in lists', detail: '"Ada Lovelace" becomes "Lovelace Ada": lists are often sorted by the last name.' }
    ]
  },
  story: {
    title: 'Reading from the back',
    text: 'You walk through the text from its last letter to its first one. Over spaces you just step. When you meet a letter, you have found the end of a word. Leave one finger there and walk on with the other hand until a space comes or the text is over. Now both fingers hold a word. Write it down, from the left finger to the right one, so it is not turned around itself. Then go on in front of it. The last word is written first, just as it should be.'
  },
  guessFirst: {
    question: 'The text is `the sky is blue`. What is the answer?',
    choices: ['`blue is sky the`', '`eulb si yks eht`', '`eht yks si eulb`'],
    correctIndex: 0,
    explanation: 'Only the order of the words changes, not the letters inside them.'
  },
  onlyOneNote: 'A well-known trick: turn the whole text around, then turn each word around. That needs no second text, but the spaces must be cleaned up as well.',
  approaches: [
    {
      id: 'from-the-back',
      name: 'Walk from the back',
      wasteful: null,
      idea: 'Look for words from the end of the text. As soon as a word is complete, add it to the answer.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <string>',
        'using namespace std;',
        '',
        'string reverseWords(string s) {',
        '    string answer = "";',
        '    int end = (int)s.size() - 1;',
        '    while (end >= 0) {',
        '        if (s[end] == \' \') {',
        '            end--;',
        '        } else {',
        '            int start = end;',
        '            while (start > 0 && s[start - 1] != \' \') {',
        '                start--;',
        '            }',
        '            if (answer != "") answer += " ";',
        '            answer += s.substr(start, end - start + 1);',
        '            end = start - 1;',
        '        }',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What gets turned around, and what does not?',
          answer: 'The order of the words, but not the letters in them.',
          choices: [
            { text: 'Only the order of the words', why: 'Each word stays as it is.', right: true },
            { text: 'Every letter', why: 'Then the words could not be read.' },
            { text: 'Only the letters in each word', why: 'Then the words keep their places.' }
          ],
          code: ['take the words from the last to the first, with one space between them'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'From where do you walk?',
          answer: 'From the end of the text to its beginning.',
          choices: [
            { text: 'From the back', why: 'So the last word is found first and can be written at once.', right: true },
            { text: 'From the front', why: 'It works, too, but each new word must go in front of the answer.' },
            { text: 'From both ends', why: 'The words may have different lengths.' }
          ],
          code: ['walk through the text from the back:', '  find the next word', '  add it to the answer'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You stand on the last letter of a word. How do you find its start?',
          answer: 'Go to the left as long as the next sign is no space.',
          choices: [
            { text: 'Go left until a space or the start of the text', why: 'Then the word is complete.', right: true },
            { text: 'Go left by a fixed number', why: 'Words have different lengths.' },
            { text: 'Look for a capital letter', why: 'Not each word has one.' }
          ],
          code: ['while end >= 0:', '  if s[end] is a space: step over it', '  else:', '    move start to the left up to the beginning of the word', '    add the word from start to end', '    go on in front of it'],
          added: [1, 2, 3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which places do you keep?',
          answer: '`end` and `start` of the word, and the answer so far.',
          choices: [
            { text: '`start`, `end` and `answer`', why: 'The two places mark one word.', right: true },
            { text: 'Only `start`', why: 'Then you do not know where the word ends.' },
            { text: 'The number of words', why: 'Nobody asks for it.' }
          ],
          code: [plan[0], plan[1], plan[2], plan[3], plan[4], plan[5], plan[6], plan[7], plan[8], '      add the word from start to end, then end = start - 1', plan[11]],
          added: [0, 1, 6, 7, 8, 10]
        },
        {
          label: '5. The decision (condition)',
          question: 'When do you add a space?',
          answer: 'Before each word but the first one.',
          choices: [
            { text: 'Before a word, if the answer is not empty', why: 'So there is never a space at an end.', right: true },
            { text: 'For each space in the text', why: 'Then double spaces come back.' },
            { text: 'After each word', why: 'Then there is one too many at the end.' }
          ],
          code: plan,
          added: [9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What if the text has only spaces?',
          answer: 'You step over all of them, and the answer stays empty.',
          choices: [
            { text: 'The answer is empty', why: 'Only a word adds something, and there is none.', right: true },
            { text: 'The answer is one space', why: 'A space comes only between two words.' },
            { text: 'The loop never ends', why: '`end` gets smaller in each round.' }
          ],
          code: plan,
          added: [2, 7]
        }
      ],
      generateSteps({ s }) {
        const steps = [];
        const items = [...s].map((c, id) => ({ id, val: c === ' ' ? '␣' : c }));
        let answer = '';
        let used = [];
        let asks = 0;
        const push = (o) => steps.push({ items, sorted: [...used], vars: { answer: answer ? `"${answer}"` : '(empty)' }, ...o });
        let end = s.length - 1;
        push({ pointers: { end }, say: 'Start at the last sign. Spaces are shown as ␣.', pseudoLine: 1, cppLine: [4, 5] });
        const total = s.split(' ').filter(Boolean).length;
        let found = 0;
        while (end >= 0) {
          if (s[end] === ' ') {
            push({ active: [end], pointers: { end }, say: 'A space. Step over it.', pseudoLine: [2, 3, 4], cppLine: [6, 7, 8] });
            end--;
            continue;
          }
          push({ active: [end], pointers: { end }, say: `${s[end]} is the last letter of a word.`, pseudoLine: [2, 3, 5, 6], cppLine: [6, 7, 9, 10] });
          let start = end;
          while (start > 0 && s[start - 1] !== ' ') start--;
          found++;
          const word = s.slice(start, end + 1);
          const o = { range: [start, end], pointers: start === end ? { start } : { start, end }, say: `Go left to the start of the word: "${word}".`, pseudoLine: [7, 8], cppLine: [11, 12] };
          if (asks < 3) {
            asks++;
            const next = answer ? `${answer} ${word}` : word;
            const turned = [...word].reverse().join('');
            o.ask = ask('What is the answer after this word?', [`"${next}"`, answer ? 'One space, and then the word.' : 'The first word gets no space.', true], [`"${answer ? `${word} ${answer}` : `${word} `}"`, answer ? 'New words go to the end.' : 'A space comes only before the next word.'], [`"${answer ? `${answer} ` : ''}${turned}"`, 'The letters of a word stay in order.'], [`"${answer}${word}${answer ? '' : ' .'}"`, 'There must be one space between two words.'], [`" ${next}"`, 'There is no space at the front.']);
          }
          push(o);
          answer = answer ? `${answer} ${word}` : word;
          used = [...used, ...Array.from({ length: word.length }, (_, i) => start + i)];
          end = start - 1;
          push({ pointers: end >= 0 ? { end } : {}, say: found === 1 ? `Add "${word}". It is the first word, so no space.` : `Add one space and "${word}".`, pseudoLine: [9, 10], cppLine: [14, 15, 16] });
        }
        push({ say: total ? `The text is used up. The answer is "${answer}".` : 'There was no word. The answer is empty.', pseudoLine: 11, cppLine: 19, result: answer });
        return steps;
      }
    }
  ],
  slips: [
    'Copying each space of the text. Then double spaces and spaces at the ends come back.',
    'Forgetting the first word of the text. It has no space in front of it.',
    'Turning the letters around as well.'
  ],
  quiz: [
    {
      q: 'What does the inner loop check first, and why?',
      choices: [
        { text: '`start > 0`, so that it never looks in front of the text', why: 'The first word ends at the start of the text, not at a space.', right: true },
        { text: '`s[start - 1]`, for this is what matters', why: 'At place $0$ this would be a look at place $-1$.' },
        { text: 'The order plays no role', why: 'C++ checks from left to right and stops early.' }
      ]
    },
    {
      q: 'Each letter lies in two loops. Is the time then $O(n^2)$?',
      choices: [
        { text: 'It is $O(n)$', why: 'After a word, `end` jumps in front of it. Each sign is visited a fixed number of times.', right: true },
        { text: 'It is $O(n^2)$', why: 'The inner loop does not start anew at the same place.' },
        { text: 'It depends on the number of spaces', why: 'Spaces and letters both cost a fixed number of steps.' }
      ]
    },
    {
      q: 'You apply the program to its own answer. What do you get?',
      choices: [
        { text: 'The text with cleaned-up spaces', why: 'The words are in their old order again, with one space between them.', right: true },
        { text: 'Exactly the old text', why: 'Extra spaces are gone for good.' },
        { text: 'The same answer again', why: 'The order is turned once more.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each sign is looked at a fixed number of times.',
    space: '$O(n)$',
    spaceExplain: 'The answer is a new text.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/reverse-every-word-in-a-string',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/strings/reverse-every-word-in-a-string'
  }
};
