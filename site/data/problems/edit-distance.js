// A table for two texts: b on top, a on the left, with a free row and column for "no letters".
const letters = (a, b, t, hot = [], from = []) => ({ rows: [[' ', ' ', ...b], ...t.map((row, i) => [i ? a[i - 1] : ' ', ...row])], active: hot.map(([i, j]) => [i + 1, j + 1]), done: from.map(([i, j]) => [i + 1, j + 1]) });
// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
// Each cell of a grid is a tile with an id of its own.
const asTiles = (grid) => ({ ...grid, rows: grid.rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))) });

export default {
  slug: 'edit-distance',
  topic: 'dp',
  title: 'Edit distance',
  summary: 'Turn the text $a$ into the text $b$. In one step you may insert a letter, delete a letter or replace a letter by another one. What is the smallest number of steps?',
  defaultInput: { a: ['c', 'a', 'r', 't'], b: ['c', 'u', 't'] },
  extraInputs: [{ a: ['x'], b: ['x'] }, { a: ['x'], b: ['y'] }, { a: ['a', 'b', 'c'], b: ['b', 'c'] }, { a: ['a'], b: ['b', 'a', 'c'] }],
  makeInput() {
    const text = (n) => Array.from({ length: n }, () => 'abc'[Math.floor(Math.random() * 3)]);
    return { a: text(3 + Math.floor(Math.random() * 2)), b: text(3 + Math.floor(Math.random() * 2)) };
  },
  expected({ a, b }) {
    // walk outwards from a: all texts that are one step away, then two, and so on
    const goal = b.join('');
    const abc = [...new Set(b)];
    const seen = new Set([a.join('')]);
    for (let layer = [...seen], steps = 0; ; steps++) {
      if (layer.includes(goal)) return steps;
      const next = [];
      for (const w of layer) for (let i = 0; i <= w.length; i++) {
        const made = [w.slice(0, i) + w.slice(i + 1), ...abc.flatMap((x) => [w.slice(0, i) + x + w.slice(i), w.slice(0, i) + x + w.slice(i + 1)])];
        for (const v of made) if (v.length <= Math.max(a.length, b.length) && !seen.has(v)) { seen.add(v); next.push(v); }
      }
      layer = next;
    }
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <map>',
    'int main() {',
    '  if (editSteps("planet", "plan") != 2 || editSteps("abcdefg", "azced") != 4) return 1;',
    '  if (editSteps("", "abc") != 3 || editSteps("abc", "") != 3 || editSteps("", "") != 0 || editSteps("same", "same") != 0) return 1;',
    '  if (editSteps("horse", "ros") != 3 || editSteps("intention", "execution") != 5) return 1;',
    '  // all texts of a and b with up to 5 letters; walk outwards one step at a time',
    '  vector<string> words = {""};',
    '  for (size_t k = 0; k < words.size(); ++k) if (words[k].size() < 5) { words.push_back(words[k] + "a"); words.push_back(words[k] + "b"); }',
    '  for (size_t s = 0; s < words.size(); s += 3) {',
    '    map<string, int> dist = {{words[s], 0}};',
    '    vector<string> line = {words[s]};',
    '    for (size_t head = 0; head < line.size(); ++head) {',
    '      string w = line[head];',
    '      vector<string> made;',
    '      for (size_t i = 0; i <= w.size(); ++i) {',
    '        for (string x : {"a", "b"}) {',
    '          if (w.size() < 5) made.push_back(w.substr(0, i) + x + w.substr(i));',
    '          if (i < w.size()) made.push_back(w.substr(0, i) + x + w.substr(i + 1));',
    '        }',
    '        if (i < w.size()) made.push_back(w.substr(0, i) + w.substr(i + 1));',
    '      }',
    '      for (string& v : made) if (!dist.count(v)) { dist[v] = dist[w] + 1; line.push_back(v); }',
    '    }',
    '    for (string& w : words) if (editSteps(words[s], w) != dist[w]) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Whenever a program says "did you mean ...?", it has measured this distance.',
    uses: [
      { title: 'Spelling help', detail: 'For a word that is not in the dictionary, the program offers those with the smallest distance.' },
      { title: 'Finding double entries', detail: '"Jon Smith" and "John Smith" are one step apart. Probably it is the same person.' }
    ]
  },
  story: {
    title: 'What happens to the last letter?',
    text: 'Look at the last letters of both texts. If they are equal, leave them alone: nothing has to be paid. If not, one of three things was done at the end. The last letter of $a$ was deleted. Or the last letter of $b$ was inserted. Or the one was replaced by the other. Each costs one step and leaves shorter texts, for which you have the answer already. Take the cheapest.'
  },
  guessFirst: {
    question: 'How many steps does it take to get from "cat" to "chart"?',
    choices: ['$1$', '$2$', '$3$'],
    correctIndex: 1,
    explanation: 'Insert the h and the r. Two letters are missing, so fewer than two steps can never be enough.'
  },
  onlyOneNote: 'Trying all three steps with plain recursion triples the work with every letter. The table answers each pair of beginnings once. Two rows of it would be enough if you want only the number.',
  approaches: [
    {
      id: 'table',
      name: 'A table for all beginnings of both texts',
      wasteful: null,
      idea: '`cost[i][j]` is the smallest number of steps from the first $i$ letters of $a$ to the first $j$ letters of $b$. Equal last letters cost nothing extra. Otherwise it is one more than the smallest of three neighbours.',
      hasCallStack: false,
      pseudo: [
        'procedure editSteps(a, b):',
        '  n = length of a',
        '  m = length of b',
        '  cost = array of size n + 1 filled with array of size m + 1 filled with 0',
        '  for i from 0 to n:',
        '    cost[i][0] = i',
        '  for j from 0 to m:',
        '    cost[0][j] = j',
        '  for i from 1 to n:',
        '    for j from 1 to m:',
        '      if a[i - 1] == b[j - 1]:',
        '        cost[i][j] = cost[i - 1][j - 1]',
        '      else:',
        '        low = min(cost[i - 1][j], cost[i][j - 1])',
        '        cost[i][j] = min(low, cost[i - 1][j - 1]) + 1',
        '  return cost[n][m]'
      ],
      cpp: [
        '#include <string>',
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int editSteps(string a, string b) {',
        '    int n = static_cast<int>(a.size());',
        '    int m = static_cast<int>(b.size());',
        '    vector<vector<int>> cost(n + 1, vector<int>(m + 1, 0));',
        '    for (int i = 0; i <= n; ++i) {',
        '        cost[i][0] = i;',
        '    }',
        '    for (int j = 0; j <= m; ++j) {',
        '        cost[0][j] = j;',
        '    }',
        '    for (int i = 1; i <= n; ++i) {',
        '        for (int j = 1; j <= m; ++j) {',
        '            if (a[i - 1] == b[j - 1]) {',
        '                cost[i][j] = cost[i - 1][j - 1];',
        '            } else {',
        '                int low = min(cost[i - 1][j], cost[i][j - 1]);',
        '                cost[i][j] = min(low, cost[i - 1][j - 1]) + 1;',
        '            }',
        '        }',
        '    }',
        '    return cost[n][m];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You want to turn "cart" into "cut". Both end with "t". What do you do with this letter?',
          answer: 'Leave it. The task is now to turn "car" into "cu".',
          choices: [
            { text: 'Leave it and go on with "car" and "cu"', why: 'An equal last letter costs nothing.', right: true },
            { text: 'Delete it and insert it again', why: 'That costs two steps for nothing.' },
            { text: 'Replace it by "u"', why: 'The goal ends with "t".' }
          ],
          code: ['compare the last letters: leave equal ones alone, otherwise pay for one step'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'After each step both texts, or one of them, are shorter by a letter. For which pairs do you need the cost?',
          answer: 'For every beginning of $a$ with every beginning of $b$.',
          choices: [
            { text: 'Every beginning of $a$ with every beginning of $b$', why: 'Letters are taken off only at the end.', right: true },
            { text: 'Only beginnings of equal length', why: 'After a deletion the lengths differ.' },
            { text: 'Every letter of $a$ with every letter of $b$, by themselves', why: 'A cell stands for whole beginnings, not for two single letters.' }
          ],
          code: ['for each beginning of a, with i letters:', '  for each beginning of b, with j letters:', '    find cost[i][j]'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The last letters differ. Which neighbour stands for "delete the last letter of $a$"?',
          answer: 'The one above: one letter less of $a$, and all of $b$ is still to be made.',
          choices: [
            { text: 'The one above, `cost[i - 1][j]`', why: 'After the deletion, $i - 1$ letters of $a$ remain.', right: true },
            { text: 'The one on the left, `cost[i][j - 1]`', why: 'That one stands for inserting the last letter of $b$.' },
            { text: 'The one diagonally above', why: 'That stands for replacing one letter by the other.' }
          ],
          code: ['for each beginning of a, with i letters:', '  for each beginning of b, with j letters:', '    equal last letters: cost[i][j] = cost[i - 1][j - 1]', '    different ones: one more than the smallest of cost[i - 1][j], cost[i][j - 1], cost[i - 1][j - 1]'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does it cost to turn the first $4$ letters of $a$ into an empty text?',
          answer: '$4$ deletions. So column $0$ holds $0, 1, 2, 3, 4, \\dots$',
          choices: [
            { text: '$4$', why: 'Each letter has to be deleted. In the same way row $0$ counts insertions.', right: true },
            { text: '$0$', why: 'That was right for common letters. Here letters cost something.' },
            { text: '$1$', why: 'One step takes away only one letter.' }
          ],
          code: ['n = length of a', 'm = length of b', 'cost = array of size n + 1 filled with array of size m + 1 filled with 0', 'for i from 0 to n:', '  cost[i][0] = i', 'for j from 0 to m:', '  cost[0][j] = j', 'for i from 1 to n:', '  for j from 1 to m:', '    fill cost[i][j] with the rule above', 'return cost[n][m]'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
        },
        {
          label: '5. The decision (condition)',
          question: 'The letters differ. Above stands $3$, on the left $2$, diagonally above $2$. What goes into the cell?',
          answer: '$3$: the smallest is $2$, and one step comes on top.',
          choices: [
            { text: '$3$', why: '$\\min(3, 2, 2) + 1$.', right: true },
            { text: '$2$', why: 'Different letters always cost a step.' },
            { text: '$4$', why: 'That would build on the most expensive neighbour.' }
          ],
          code: ['n = length of a', 'm = length of b', 'cost = array of size n + 1 filled with array of size m + 1 filled with 0', 'fill column 0 with 0, 1, 2, ... and row 0 in the same way', 'for i from 1 to n:', '  for j from 1 to m:', '    if a[i - 1] == b[j - 1]:', '      cost[i][j] = cost[i - 1][j - 1]', '    else:', '      low = min(cost[i - 1][j], cost[i][j - 1])', '      cost[i][j] = min(low, cost[i - 1][j - 1]) + 1', 'return cost[n][m]'],
          added: [6, 7, 8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'One of the texts is empty. What does the code return?',
          answer: 'The length of the other one. The two loops at the start have written it there already.',
          choices: [
            { text: 'The length of the other text', why: 'All its letters must be inserted or deleted.', right: true },
            { text: '$0$', why: 'Only two empty texts are equal without any step.' },
            { text: 'It reads outside the texts', why: 'The main loops do not run then.' }
          ],
          code: ['procedure editSteps(a, b):', '  n = length of a', '  m = length of b', '  cost = array of size n + 1 filled with array of size m + 1 filled with 0', '  for i from 0 to n:', '    cost[i][0] = i', '  for j from 0 to m:', '    cost[0][j] = j', '  for i from 1 to n:', '    for j from 1 to m:', '      if a[i - 1] == b[j - 1]:', '        cost[i][j] = cost[i - 1][j - 1]', '      else:', '        low = min(cost[i - 1][j], cost[i][j - 1])', '        cost[i][j] = min(low, cost[i - 1][j - 1]) + 1', '  return cost[n][m]'],
          added: [4, 5, 6, 7]
        }
      ],
      generateSteps({ a, b }) {
        const n = a.length;
        const m = b.length;
        const cost = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i ? (j ? 0 : i) : j)));
        const shown = cost.map((row, i) => row.map((v, j) => (i && j ? '·' : v)));
        const steps = [];
        let asks = 0;
        const push = (o, hot = [], from = []) => steps.push({ items: [], grid: asTiles(letters(a, b, shown.map((row) => [...row]), hot, from)), ...o });
        push({ say: `Turn ${a.join('')}, on the left, into ${b.join('')}, on top. On the edges letters are only deleted or only inserted.`, vars: { n, m }, pseudoLine: [1, 2, 3, 4, 5, 6, 7], cppLine: [6, 7, 8, 9, 10, 12, 13] });
        for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
          const same = a[i - 1] === b[j - 1];
          const up = cost[i - 1][j];
          const left = cost[i][j - 1];
          const diag = cost[i - 1][j - 1];
          const low = Math.min(up, left, diag);
          const value = same ? diag : low + 1;
          if (asks < 3 && (same ? i + j > 2 : i > 1 && new Set([up, left, diag]).size > 1)) {
            asks++;
            push({
              say: `Compare ${a[i - 1]} with ${b[j - 1]}.`,
              ask: { q: `The letters are ${a[i - 1]} and ${b[j - 1]}. Above stands ${up}, on the left ${left}, diagonally above ${diag}. What goes into the cell?`, choices: [
                { text: `${value}`, why: same ? `Equal letters cost nothing: take the ${diag} from the diagonal.` : `The smallest neighbour is ${low}, and one step comes on top.`, right: true },
                ...others(value, [[same ? diag + 1 : low, same ? 'Equal letters need no step.' : 'Different letters cost a step.'], [Math.max(up, left, diag) + 1, 'Build on the cheapest neighbour, not on the dearest.'], [value + 1, 'At most one step comes on top of the cheapest neighbour.'], [value + 2, 'At most one step comes on top of the cheapest neighbour.']])
              ] },
              vars: { i, j }, pseudoLine: [8, 9], cppLine: [15, 16]
            }, [[i, j]], [[i - 1, j], [i, j - 1], [i - 1, j - 1]]);
          }
          cost[i][j] = value;
          shown[i][j] = value;
          const how = diag === low ? `replace ${a[i - 1]} by ${b[j - 1]}` : up === low ? `delete ${a[i - 1]}` : `insert ${b[j - 1]}`;
          push({ say: same ? `${a[i - 1]} and ${b[j - 1]} are equal. Take the ${diag} from the diagonal.` : `${a[i - 1]} and ${b[j - 1]} differ. Cheapest: ${how}, ${low} + 1 = ${value}.`, vars: { i, j }, pseudoLine: same ? [10, 11] : [10, 12, 13, 14], cppLine: same ? [17, 18] : [17, 19, 20, 21] }, [[i, j]], same || diag === low ? [[i - 1, j - 1]] : up === low ? [[i - 1, j]] : [[i, j - 1]]);
        }
        push({ say: `It takes ${cost[n][m]} step${cost[n][m] === 1 ? '' : 's'}.`, vars: { n, m }, pseudoLine: 15, cppLine: 25, result: cost[n][m] }, [[n, m]]);
        return steps;
      }
    }
  ],
  slips: [
    'Filling the first row and column with $0$, as for common letters.',
    'Adding a step for equal letters.',
    'Leaving out one of the three neighbours.'
  ],
  quiz: [
    {
      q: 'How many steps from "sun" to "sand"?',
      choices: [
        { text: '$2$', why: 'Replace u by a, and insert a d at the end.', right: true },
        { text: '$1$', why: 'One letter differs, and one is missing.' },
        { text: '$3$', why: 'Two steps are enough.' }
      ]
    },
    {
      q: 'You know the distance from $a$ to $b$. What is the one from $b$ to $a$?',
      choices: [
        { text: 'The same', why: 'Do every step backwards: an insertion becomes a deletion, and a replacement is undone.', right: true },
        { text: 'Larger if $b$ is longer', why: 'Deleting costs as much as inserting.' },
        { text: 'It has to be worked out anew', why: 'It can, but the result is the same.' }
      ]
    },
    {
      q: 'Replacing is no longer allowed. What is the rule for different letters then?',
      choices: [
        { text: 'One more than the smaller one of above and left', why: 'The diagonal stood for replacing, so it falls away.', right: true },
        { text: 'Two more than the diagonal value, always', why: 'Deleting and inserting once each is only one of the possible ways.' },
        { text: 'The same as before', why: 'The diagonal may no longer be used for different letters.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot m)$',
    timeExplain: 'For texts with $n$ and $m$ letters, each cell of the table looks at three neighbours.',
    space: '$O(n \\cdot m)$',
    spaceExplain: 'The table has a cell for each pair of beginnings.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/edit-distance',
    blog: null
  }
};
