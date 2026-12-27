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
  slug: 'fruit-into-baskets',
  topic: 'sliding-window',
  title: 'Fruit Into Baskets',
  summary: 'Trees stand in a row, and each bears one kind of fruit. You have two baskets, and each may hold only one kind. Start at any tree, walk to the right, and pick one fruit from every tree until you meet a third kind. How many fruits can you pick at most?',
  defaultInput: { fruits: [1, 2, 1, 3, 3, 1, 3, 2] },
  extraInputs: [{ fruits: [4] }, { fruits: [1, 2, 3] }, { fruits: [5, 5, 5, 5] }],
  makeInput() {
    const n = 6 + Math.floor(Math.random() * 4);
    return { fruits: Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 4)) };
  },
  expected({ fruits }) {
    let best = 0;
    for (let i = 0; i < fruits.length; i++) for (let j = i; j < fruits.length; j++) if (new Set(fruits.slice(i, j + 1)).size <= 2) best = Math.max(best, j - i + 1);
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    int best = 0;',
    '    for (int i = 0; i < (int)a.size(); ++i) { set<int> s; for (int j = i; j < (int)a.size(); ++j) { s.insert(a[j]); if (s.size() > 2) break; best = max(best, j - i + 1); } }',
    '    return best;',
    '  };',
    '  vector<vector<int>> fixed = {{1, 2, 1}, {0, 1, 2, 2}, {1, 2, 3, 2, 2}, {3, 3, 3, 1, 2, 1, 1, 2, 3, 3, 4}, {7}, {}, {1, 1, 1}};',
    '  for (auto& f : fixed) if (mostFruits(f) != ref(f)) return 1;',
    '  for (int t = 0; t < 500; ++t) {',
    '    vector<int> a(rand() % 25);',
    '    for (int& x : a) x = rand() % (2 + t % 5);',
    '    if (mostFruits(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Take away the story of trees and baskets, and what is left is a clear question: how long is the longest piece with at most two different values?',
    uses: [
      { title: 'Two languages', detail: 'In a row of letters you look for the longest run that a person who reads only two languages can work through.' },
      { title: 'Two colours of thread', detail: 'A sewing machine holds two spools. How long can it sew a colour pattern before it needs a third?' }
    ]
  },
  story: {
    title: 'A window that breathes',
    text: 'Think of a frame around the trees you pick from. Its right edge moves on with every step. When a third kind comes in, the left edge follows until one kind has left the frame completely. So the frame grows and shrinks but never jumps back. Every tree enters it once and leaves it at most once.'
  },
  guessFirst: {
    question: 'The trees are `1 2 3 3 3 2`. How many fruits can you pick?',
    choices: ['$3$', '$5$', '$6$'],
    correctIndex: 1,
    explanation: 'Start at the first $2$: `2 3 3 3 2` has only two kinds. With the $1$ in front there would be three.'
  },
  onlyOneNote: 'Starting at every tree and walking is the slow way. "Longest Substring Without Repeating Characters" shows how that turns into a window, so here is only the window.',
  approaches: [
    {
      id: 'two-kinds',
      name: 'A window with two kinds',
      wasteful: null,
      idea: 'Let the right edge take in one tree after the other and count the fruits of each kind. As soon as there are three kinds, move the left edge until one of them is gone. The widest window is the answer.',
      hasCallStack: false,
      pseudo: [
        'count = empty map',
        'kinds = 0',
        'left = 0',
        'best = 0',
        'for right from 0 to length of fruits - 1:',
        '  kind = fruits[right]',
        '  count[kind] = count[kind] + 1',
        '  if count[kind] == 1:',
        '    kinds = kinds + 1',
        '  while kinds > 2:',
        '    old = fruits[left]',
        '    count[old] = count[old] - 1',
        '    if count[old] == 0:',
        '      kinds = kinds - 1',
        '    left = left + 1',
        '  best = max(best, right - left + 1)',
        'return best'
      ],
      cpp: [
        '#include <vector>',
        '#include <unordered_map>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int mostFruits(const vector<int>& fruits) {',
        '    unordered_map<int, int> count;',
        '    int kinds = 0;',
        '    int left = 0;',
        '    int best = 0;',
        '    for (int right = 0; right < (int)fruits.size(); right++) {',
        '        int kind = fruits[right];',
        '        count[kind]++;',
        '        if (count[kind] == 1) {',
        '            kinds++;',
        '        }',
        '        while (kinds > 2) {',
        '            int old = fruits[left];',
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
          question: 'What does "two baskets, one kind each" mean for a stretch of the row?',
          answer: 'It may hold at most two different values.',
          choices: [
            { text: 'At most two different values', why: 'Each basket stands for one of them.', right: true },
            { text: 'At most two fruits', why: 'A basket holds as many as you like of its kind.' },
            { text: 'Exactly two different values', why: 'One kind alone is fine too.' }
          ],
          code: ['find the longest stretch with at most two different kinds'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What happens in each round?',
          answer: 'One tree comes in on the right. If that makes three kinds, trees leave on the left.',
          choices: [
            { text: 'Take one in on the right, then drop on the left as needed', why: 'After that the window is allowed again.', right: true },
            { text: 'Start a new window at each tree', why: 'Then the same trees are counted again and again.' },
            { text: 'Take one in on both sides', why: 'The left edge only moves to the right.' }
          ],
          code: ['for each tree from left to right:', '  take it into the window', '  while there are three kinds: drop the leftmost tree'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The window holds `1 1 2` and a $3$ comes in. How many trees must leave?',
          answer: 'Two: both $1$s. Then the kinds are $2$ and $3$.',
          choices: [
            { text: 'Both $1$s', why: 'One kind has to disappear completely.', right: true },
            { text: 'Only the first $1$', why: 'Then there are still three kinds.' },
            { text: 'All three', why: 'The $2$ may stay with the $3$.' }
          ],
          code: ['for each tree from left to right:', '  take it into the window', '  while there are three kinds: drop the leftmost tree', '  note the width of the window'],
          added: [3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How do you notice that a kind has left the window?',
          answer: 'Count the fruits of each kind. When a count falls to $0$, there is one kind fewer.',
          choices: [
            { text: 'A count for each kind', why: 'A count that goes from $0$ to $1$ adds a kind, and one that falls to $0$ takes a kind away.', right: true },
            { text: 'Remember only the last two kinds', why: 'You would not know when one of them has left.' },
            { text: 'Search the window each time', why: 'That takes as long as the window is wide.' }
          ],
          code: ['count = empty map', 'kinds = 0', 'left = 0', 'best = 0', 'for right from 0 to length of fruits - 1:', '  kind = fruits[right]', '  count[kind] = count[kind] + 1', '  if count[kind] == 1:', '    kinds = kinds + 1', '  while there are three kinds: drop the leftmost tree', '  best = max(best, right - left + 1)'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8, 10]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why is it `while` and not `if`?',
          answer: 'One new tree can force several old ones out.',
          choices: [
            { text: 'Several trees may have to leave', why: 'Dropping one may leave three kinds in the window.', right: true },
            { text: 'It is only a matter of taste', why: 'With `if`, the window could keep three kinds.' },
            { text: 'Because several trees come in at once', why: 'Only one comes in per round.' }
          ],
          code: ['count = empty map', 'kinds = 0', 'left = 0', 'best = 0', 'for right from 0 to length of fruits - 1:', '  kind = fruits[right]', '  count[kind] = count[kind] + 1', '  if count[kind] == 1:', '    kinds = kinds + 1', '  while kinds > 2:', '    old = fruits[left]', '    count[old] = count[old] - 1', '    if count[old] == 0:', '      kinds = kinds - 1', '    left = left + 1', '  best = max(best, right - left + 1)', 'return best'],
          added: [9, 10, 11, 12, 13, 14, 16]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What is noted as the best width, and when?',
          answer: '`right - left + 1`, after the window has been put right.',
          choices: [
            { text: 'After dropping, when the window is allowed', why: 'Before that it may hold three kinds.', right: true },
            { text: 'Before dropping', why: 'Then a width that is not allowed could count.' },
            { text: 'Only at the very end', why: 'The widest window may be long gone by then.' }
          ],
          code: ['count = empty map', 'kinds = 0', 'left = 0', 'best = 0', 'for right from 0 to length of fruits - 1:', '  kind = fruits[right]', '  count[kind] = count[kind] + 1', '  if count[kind] == 1:', '    kinds = kinds + 1', '  while kinds > 2:', '    old = fruits[left]', '    count[old] = count[old] - 1', '    if count[old] == 0:', '      kinds = kinds - 1', '    left = left + 1', '  best = max(best, right - left + 1)', 'return best'],
          added: [15, 16]
        }
      ],
      generateSteps({ fruits }) {
        const steps = [];
        const count = new Map();
        let left = 0;
        let best = 0;
        let asks = 0;
        const push = (right, o) => steps.push({
          items: tiles(fruits), ...(right >= left ? { range: [left, right], pointers: left === right ? { 'left, right': left } : { left, right } } : {}),
          trays: [tray('in the baskets', [...count].map(([k, c]) => `kind ${k}: ${c}`))], vars: { kinds: count.size, best }, ...o
        });
        push(-1, { say: 'Both baskets are empty. The window holds nothing yet.', pseudoLine: [0, 1, 2, 3], cppLine: [6, 7, 8, 9] });
        fruits.forEach((kind, right) => {
          const fresh = !count.has(kind);
          count.set(kind, (count.get(kind) || 0) + 1);
          const three = count.size > 2;
          push(right, { say: `Take in a fruit of kind ${kind}. The window now has ${count.size} ${count.size === 1 ? 'kind' : 'kinds'}.`, active: [right], pseudoLine: [5, 6, 7, 8], cppLine: [11, 12, 13, 14] });
          if (asks < 3 && (three || (right > 0 && !fresh && asks < 1))) {
            asks++;
            let l = left;
            const c = new Map(count);
            while (c.size > 2) {
              c.set(fruits[l], c.get(fruits[l]) - 1);
              if (!c.get(fruits[l])) c.delete(fruits[l]);
              l++;
            }
            const d = l - left;
            const say = (x) => (x === 0 ? 'None' : x === 1 ? 'The first one' : `The first ${x}`);
            push(right, {
              say: `The window is ${fruits.slice(left, right + 1).join(' ')}.`, pseudoLine: [9, 10, 11, 14], cppLine: [16, 17, 18, 22],
              ask: ask(`The window is ${fruits.slice(left, right + 1).join(' ')}. How many trees must leave on the left?`,
                [say(d), d ? `Then kind ${fruits[l - 1]} is gone, and two kinds are left.` : 'There are at most two kinds, so all may stay.', true],
                [d ? 'None' : 'The first one', d ? 'Three kinds are one too many for two baskets.' : 'The window is allowed, so nothing has to leave.'],
                [say(d + 1), d ? 'One fewer is enough.' : 'The window is allowed as it is.'],
                [say(d + 2), 'That is more than needed.'])
            });
          }
          while (count.size > 2) {
            const old = fruits[left];
            count.set(old, count.get(old) - 1);
            const gone = !count.get(old);
            if (gone) count.delete(old);
            left++;
            push(right, { say: gone ? `A fruit of kind ${old} leaves. That was the last one, so two kinds are left.` : `A fruit of kind ${old} leaves, but others of its kind are still inside.`, active: [left - 1], ...(gone ? { pseudoLine: [12, 13], cppLine: [19, 20] } : { pseudoLine: [9, 10, 11, 14], cppLine: [16, 17, 18, 22] }) });
          }
          const w = right - left + 1;
          if (w > best) {
            best = w;
            push(right, { say: `The window has ${w} ${w === 1 ? 'tree' : 'trees'}. That is the best so far.`, pseudoLine: 15, cppLine: 24 });
          }
        });
        push(-1, { say: `The most you can pick is ${best}.`, pseudoLine: 16, cppLine: 26, result: best });
        return steps;
      }
    }
  ],
  slips: [
    'Resetting the window to the new tree when a third kind appears. The last trees of the second kind may stay.',
    'Using the size of the map as the number of kinds while kinds with count $0$ are still in it.',
    'Noting the width before the window is allowed again.'
  ],
  quiz: [
    {
      q: 'Trees `1 2 3 4 5`. How many fruits can you pick?',
      choices: [
        { text: '$2$', why: 'Any two neighbours are two kinds, and the third tree is a third kind.', right: true },
        { text: '$5$', why: 'That would need five baskets.' },
        { text: '$1$', why: 'The second basket takes a second kind.' }
      ]
    },
    {
      q: 'The window is `4 4 7 4` and a $9$ comes in. What is the window after dropping?',
      choices: [
        { text: '`4 9`', why: 'The 7 has to go, and with it everything to its left.', right: true },
        { text: '`4 4 4 9`', why: 'A window has no holes: trees leave only on the left.' },
        { text: '`9`', why: 'The last 4 may stay beside the 9.' }
      ]
    },
    {
      q: 'How often does a single tree leave the window at most?',
      choices: [
        { text: 'Once', why: 'The left edge never moves back.', right: true },
        { text: 'Once for each later tree', why: 'After it has left, it never comes in again.' },
        { text: 'Twice', why: 'It enters once and leaves at most once.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each of the $n$ trees enters the window once and leaves it at most once.',
    space: '$O(d)$',
    spaceExplain: 'Only a few counts are kept. With many kinds of fruit, the map grows to one entry for each kind.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/fruit-into-baskets',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/fruit-into-baskets'
  }
};
