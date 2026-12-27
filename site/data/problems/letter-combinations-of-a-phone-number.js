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
  slug: 'letter-combinations-of-a-phone-number',
  topic: 'recursion',
  title: 'Letter Combinations of a Phone Number',
  summary: 'On old phones the keys $2$ to $9$ carry three or four letters each. Given some digits, write down all words that can be typed by choosing one letter for each digit.',
  defaultInput: { digits: '23' },
  extraInputs: [{ digits: '' }, { digits: '7' }],
  makeInput() {
    const n = 1 + Math.floor(Math.random() * 2);
    return { digits: Array.from({ length: n }, () => 2 + Math.floor(Math.random() * 8)).join('') };
  },
  expected({ digits }) {
    const keys = { 2: 'abc', 3: 'def', 4: 'ghi', 5: 'jkl', 6: 'mno', 7: 'pqrs', 8: 'tuv', 9: 'wxyz' };
    return digits ? [...digits].reduce((words, d) => words.flatMap((w) => [...keys[d]].map((c) => w + c)), ['']) : [];
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <algorithm>',
    'int main() {',
    '  if (!letterCombinations("").empty()) return 1;',
    '  if (letterCombinations("23") != vector<string>{"ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"}) return 1;',
    '  if (letterCombinations("7") != vector<string>{"p", "q", "r", "s"}) return 1;',
    '  const string all[] = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};',
    '  for (int t = 0; t < 60; ++t) {',
    '    string d;',
    '    int n = 1 + rand() % 5;',
    '    for (int i = 0; i < n; ++i) d += char(\'2\' + rand() % 8);',
    '    vector<string> want = {""};',
    '    for (char c : d) { vector<string> next; for (auto& w : want) for (char x : all[c - \'0\']) next.push_back(w + x); want = next; }',
    '    if (letterCombinations(d) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Two key presses, nine possible words. Five key presses, already a few hundred. This is how fast choices multiply.',
    uses: [
      { title: 'Guessing the word', detail: 'Phones with number keys had to guess which word was meant. The list of all candidates comes first, and a dictionary picks from it.' },
      { title: 'All settings of a machine', detail: 'Three switches with a few positions each: listing every setting works in exactly the same way.' }
    ]
  },
  story: {
    title: 'One question for each key',
    text: 'The word has one place for each digit. At each place you make one decision, and it does not depend on the others. So the choices form a tree: three branches for the first key, three more on each of them for the second. Every path from the top to the bottom is one word.'
  },
  guessFirst: {
    question: 'How many words can be typed with the digits `79`?',
    choices: ['$9$', '$8$', '$16$'],
    correctIndex: 2,
    explanation: 'The $7$ has four letters, `pqrs`, and the $9$ has four, `wxyz`. Each goes with each: $4 \\times 4 = 16$.'
  },
  onlyOneNote: 'Every word has to be written out, so no method can be faster than their number. One idea, walking through all choices, is enough.',
  approaches: [
    {
      id: 'one-key',
      name: 'One key after the other',
      wasteful: null,
      idea: 'For the current digit, try each of its letters. Put it at the end of the word, go on with the next digit, then take it off again. When no digit is left, the word is complete.',
      hasCallStack: true,
      pseudo: [
        'procedure typeKey(i, word, digits, out):',
        '  if i == length of digits:',
        '    append word to out',
        '    return',
        '  letters = letters on the key digits[i]',
        '  for each c in letters:',
        '    append c to word',
        '    typeKey(i + 1, word, digits, out)',
        '    word.pop_back()',
        'procedure letterCombinations(digits):',
        '  out = empty list',
        '  if digits is empty:',
        '    return out',
        '  word = ""',
        '  typeKey(0, word, digits, out)',
        '  return out'
      ],
      cpp: [
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'const vector<string> KEYS = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};',
        '',
        'void typeKey(int i, string& word, const string& digits, vector<string>& out) {',
        '    if (i == (int)digits.size()) {',
        '        out.push_back(word);',
        '        return;',
        '    }',
        '    const string& letters = KEYS[digits[i] - \'0\'];',
        '    for (char c : letters) {',
        '        word.push_back(c);',
        '        typeKey(i + 1, word, digits, out);',
        '        word.pop_back();',
        '    }',
        '}',
        '',
        'vector<string> letterCombinations(const string& digits) {',
        '    vector<string> out;',
        '    if (digits.empty()) {',
        '        return out;',
        '    }',
        '    string word;',
        '    typeKey(0, word, digits, out);',
        '    return out;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You have chosen `a` for the digit $2$. What remains to be done?',
          answer: 'Find all ways to type the remaining digits, and put `a` in front of each.',
          choices: [
            { text: 'The same task for the remaining digits', why: 'One digit fewer, everything else the same.', right: true },
            { text: 'The same task for all digits again', why: 'The first digit is settled for now.' },
            { text: 'Nothing, the word is complete', why: 'Each digit gives one letter.' }
          ],
          code: ['choose a letter for this digit, then do the same for the next digit'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats at one digit?',
          answer: 'Each of its three or four letters gets a turn.',
          choices: [
            { text: 'Trying each letter of the key', why: 'Every letter leads to its own words.', right: true },
            { text: 'Trying each letter of the alphabet', why: 'Only those on the key can be typed.' },
            { text: 'Pressing the key several times', why: 'Each digit stands for one letter here.' }
          ],
          code: ['for each letter on the key:', '  put it at the end of the word', '  go on with the next digit'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You come back from the next digit and `a` has had its turn. What must you do before you try `b`?',
          answer: 'Take the `a` off the word again.',
          choices: [
            { text: 'Remove the last letter', why: 'Then `b` can stand in the same place.', right: true },
            { text: 'Nothing', why: 'The word would become `ab`, with two letters for one digit.' },
            { text: 'Clear the whole word', why: 'The letters of earlier digits must stay.' }
          ],
          code: ['for each letter on the key:', '  put it at the end of the word', '  go on with the next digit', '  take it off again'],
          added: [3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does a call have to know?',
          answer: 'Which digit it is responsible for, and the word typed so far.',
          choices: [
            { text: 'The place $i$ and the word so far', why: 'The rest, the digits and the output list, is the same for all calls.', right: true },
            { text: 'Only the word', why: 'The place is its length, true, but then it must be counted each time.' },
            { text: 'All words found so far', why: 'They are written into a common list.' }
          ],
          code: ['procedure typeKey(i, word, digits, out):', '  letters = letters on the key digits[i]', '  for each c in letters:', '    append c to word', '    typeKey(i + 1, word, digits, out)', '    word.pop_back()'],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'When is a word complete?',
          answer: 'When every digit has a letter, so when $i$ equals the number of digits.',
          choices: [
            { text: 'When $i$ equals the number of digits', why: 'There is no digit left to decide.', right: true },
            { text: 'When the last key has only one letter left', why: 'Each of its letters makes its own word.' },
            { text: 'When $i$ equals the last position', why: 'The last digit still needs its letter.' }
          ],
          code: ['procedure typeKey(i, word, digits, out):', '  if i == length of digits:', '    append word to out', '    return', '  letters = letters on the key digits[i]', '  for each c in letters:', '    append c to word', '    typeKey(i + 1, word, digits, out)', '    word.pop_back()'],
          added: [1, 2, 3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'No digit is given at all. What should come out?',
          answer: 'An empty list. Without the extra check, the result would be a list with one empty word.',
          choices: [
            { text: 'An empty list', why: 'The task asks for words that were typed, and nothing was typed.', right: true },
            { text: 'A list with the empty word', why: 'That is what the recursion alone would produce.' },
            { text: 'All letters of the alphabet', why: 'Without a key there is no letter.' }
          ],
          code: ['procedure typeKey(i, word, digits, out):', '  if i == length of digits:', '    append word to out', '    return', '  letters = letters on the key digits[i]', '  for each c in letters:', '    append c to word', '    typeKey(i + 1, word, digits, out)', '    word.pop_back()', 'procedure letterCombinations(digits):', '  out = empty list', '  if digits is empty:', '    return out', '  word = ""', '  typeKey(0, word, digits, out)', '  return out'],
          added: [11, 12]
        }
      ],
      generateSteps({ digits }) {
        const keys = { 2: 'abc', 3: 'def', 4: 'ghi', 5: 'jkl', 6: 'mno', 7: 'pqrs', 8: 'tuv', 9: 'wxyz' };
        const steps = [];
        const out = [];
        const open = [];
        let word = '';
        let asks = 0;
        const push = (i, o) => steps.push({ items: tiles([...digits]), active: i < digits.length ? [i] : [], trays: [tray('letters on this key', i < digits.length ? [...keys[digits[i]]] : []), tray('word', [...word]), tray('typed', out)], callStack: open.map((k) => `typeKey(${k})`), vars: { i, words: out.length }, ...o });
        push(0, { say: digits ? `The digits are ${[...digits].join(', ')}. Each stands for one letter of its key.` : 'No digit is given.', pseudoLine: [10, 13, 14], cppLine: [20, 24, 25] });
        if (!digits) {
          push(0, { say: 'What should the answer be?', pseudoLine: [11, 12], cppLine: [21, 22], ask: ask('No key was pressed. How many words are there?', ['None', 'Nothing was typed, so the list is empty.', true], ['One, the empty word', 'The task counts only typed words.'], ['26', 'Without a key there is no letter.']) });
          push(0, { say: 'Return an empty list.', pseudoLine: [11, 12], cppLine: [21, 22], result: [] });
          return steps;
        }
        const type = (i) => {
          open.push(i);
          if (i === digits.length) {
            out.push(word);
            push(i, { say: `Every digit has its letter. Write down "${word}".`, pseudoLine: [1, 2, 3], cppLine: [7, 8, 9] });
            open.pop();
            return;
          }
          const letters = [...keys[digits[i]]];
          letters.forEach((c, k) => {
            word += c;
            push(i, { say: `Key ${digits[i]}: choose "${c}". The word is now "${word}".`, pseudoLine: [6, 7], cppLine: [13, 14] });
            type(i + 1);
            const old = word;
            word = word.slice(0, -1);
            if (asks < 3 && (k === 0 || k === letters.length - 1)) {
              asks++;
              const next = letters[k + 1];
              push(i, {
                say: `Back at key ${digits[i]}. Take "${c}" off again.`, pseudoLine: 8, cppLine: 15,
                ask: ask(`Key ${digits[i]} has the letters ${letters.join(', ')}, and "${c}" has had its turn. What comes next?`,
                  next ? [`Choose "${next}" for the same key`, 'It is the next letter on this key.', true] : [i ? `Go back to key ${digits[i - 1]}` : 'Everything is done', 'All letters of this key have had their turn.', true],
                  [`Choose "${c}" once more`, 'Each letter gets one turn here.'],
                  ['Press the next key', `The words with "${old}" are written down already.`])
              });
            } else push(i, { say: `Take "${c}" off again.`, pseudoLine: 8, cppLine: 15 });
          });
          open.pop();
        };
        type(0);
        push(digits.length, { say: `All choices have been tried: ${out.length} words.`, pseudoLine: 15, cppLine: 26, result: out });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting to take the letter off again, so that the words grow longer and longer.',
    'Returning one empty word when no digit is given.',
    'Believing that every key has three letters. The keys $7$ and $9$ have four.'
  ],
  quiz: [
    {
      q: 'How many words belong to the digits `234`?',
      choices: [
        { text: '$27$', why: '3 times 3 times 3.', right: true },
        { text: '$9$', why: 'The choices are multiplied, not added.' },
        { text: '$6$', why: 'That is the number of orders of three things.' }
      ]
    },
    {
      q: 'In which order do the words for `23` begin?',
      choices: [
        { text: '`ad`, `ae`, `af`, `bd`', why: 'The last digit changes first, the first one last.', right: true },
        { text: '`ad`, `bd`, `cd`, `ae`', why: 'The first letter stays until all letters of the second key are done.' },
        { text: '`ad`, `be`, `cf`', why: 'Every letter goes with every letter.' }
      ]
    },
    {
      q: 'How many calls are open at the same time, at most, for $4$ digits?',
      choices: [
        { text: '$5$', why: 'One for each digit and one that writes the word down.', right: true },
        { text: '$81$', why: 'That many words there may be, but they are made one after the other.' },
        { text: '$1$', why: 'Each call waits for the one it has started.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot 4^n)$',
    timeExplain: 'With $n$ digits there are at most $4^n$ words, and each has $n$ letters.',
    space: '$O(n)$',
    spaceExplain: 'The word and the open calls, besides the answer itself.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/letter-combinations-of-a-phone-number',
    blog: null
  }
};
