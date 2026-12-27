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
  slug: 'hand-of-straights',
  topic: 'heaps',
  title: 'Hand of Straights',
  summary: 'You hold cards with numbers. Can they all be arranged into groups of a given size, so that each group consists of numbers in a row, such as $4, 5, 6$?',
  defaultInput: { hand: [1, 2, 3, 6, 2, 3, 4, 7, 8], size: 3 },
  extraInputs: [{ hand: [1, 2, 3, 4, 5], size: 4 }, { hand: [5], size: 1 }, { hand: [1, 1, 2, 2], size: 2 }, { hand: [1, 2, 4, 5], size: 2 }, { hand: [1, 2, 3, 5], size: 2 }],
  makeInput() {
    const size = 2 + Math.floor(Math.random() * 2);
    const groups = size === 2 ? 4 : 3;
    const hand = [];
    for (let g = 0; g < groups; g++) {
      const from = 1 + Math.floor(Math.random() * 6);
      for (let i = 0; i < size; i++) hand.push(from + i);
    }
    if (Math.random() < 0.4) hand[Math.floor(Math.random() * hand.length)] = 1 + Math.floor(Math.random() * 8);
    return { hand: hand.sort(() => Math.random() - 0.5), size };
  },
  expected({ hand, size }) {
    const go = (rest) => {
      if (!rest.length) return true;
      // the largest card must be the end of some group
      const top = Math.max(...rest);
      const left = [...rest];
      for (let v = top; v > top - size; v--) {
        const i = left.indexOf(v);
        if (i < 0) return false;
        left.splice(i, 1);
      }
      return go(left);
    };
    return hand.length % size === 0 && go(hand);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <algorithm>',
    'int main() {',
    '  auto ref = [](vector<int> a, int size) {',
    '    if (a.size() % size) return false;',
    '    while (!a.empty()) {',
    '      int top = *max_element(a.begin(), a.end());',
    '      for (int v = top; v > top - size; --v) { auto it = find(a.begin(), a.end(), v); if (it == a.end()) return false; a.erase(it); }',
    '    }',
    '    return true;',
    '  };',
    '  if (!canGroup({1, 2, 3, 6, 2, 3, 4, 7, 8}, 3) || canGroup({1, 2, 3, 4, 5}, 4) || canGroup({1, 2, 4, 5, 7, 8}, 3)) return 1;',
    '  int yes = 0;',
    '  for (int t = 0; t < 600; ++t) {',
    '    int size = 1 + rand() % 4, g = 1 + rand() % 4;',
    '    vector<int> a;',
    '    for (int i = 0; i < g; ++i) { int s = rand() % 7; for (int j = 0; j < size; ++j) a.push_back(s + j); }',
    '    if (rand() % 2) a[rand() % a.size()] = rand() % 9;',
    '    if (rand() % 9 == 0) a.push_back(rand() % 9);',
    '    random_shuffle(a.begin(), a.end());',
    '    bool want = ref(a, size);',
    '    yes += want;',
    '    if (canGroup(a, size) != want) return 1;',
    '  }',
    '  return yes == 0;',
    '}'
  ],
  whyCare: {
    hook: 'The smallest card has no choice. It can only be the first of its group, and that settles which cards it needs.',
    uses: [
      { title: 'Shifts without gaps', detail: 'Each worker takes three days in a row. Can the free days be covered exactly?' },
      { title: 'Card games', detail: 'In many games you lay down runs. This tells whether your whole hand can go down at once.' }
    ]
  },
  story: {
    title: 'Start where there is no choice',
    text: 'A card in the middle, say a $5$, could belong to $3,4,5$ or $4,5,6$ or $5,6,7$. That looks like a lot of trying. But the smallest card left can only stand at the front, because nothing smaller is there. So its group is fixed. Take these cards away, and the next smallest card is in the same position. A puzzle with many choices becomes one without any.'
  },
  guessFirst: {
    question: 'You have the cards $1, 2, 2, 3, 3, 4$ and want groups of $3$. Does it work?',
    choices: ['Yes', 'No, because $2$ and $3$ appear twice', 'No, because there are two gaps'],
    correctIndex: 0,
    explanation: 'The $1$ needs a $2$ and a $3$. What is left is $2, 3, 4$, which is a group as well.'
  },
  onlyOneNote: 'Trying all ways to group the cards is hopeless and needless: starting from the smallest card, every step is forced.',
  approaches: [
    {
      id: 'smallest-first',
      name: 'The smallest card starts a group',
      wasteful: null,
      idea: 'Count how often each number is there. Go through the numbers from small to large. If a number still has $c$ cards, then $c$ groups start there, and each of the following numbers must give $c$ cards.',
      hasCallStack: false,
      pseudo: [
        'procedure canGroup(hand, size):',
        '  if length of hand % size != 0:',
        '    return false',
        '  sort hand',
        '  left = empty map',
        '  for each x in hand:',
        '    left[x] = left[x] + 1',
        '  for each x in hand:',
        '    c = left[x]',
        '    if c > 0:',
        '      for v from x to x + size - 1:',
        '        if v is not in left:',
        '          return false',
        '        if left[v] < c:',
        '          return false',
        '        left[v] = left[v] - c',
        '  return true'
      ],
      cpp: [
        '#include <vector>',
        '#include <unordered_map>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'bool canGroup(vector<int> hand, int size) {',
        '    if (hand.size() % size != 0) {',
        '        return false;',
        '    }',
        '    sort(hand.begin(), hand.end());',
        '    unordered_map<int, int> left;',
        '    for (int x : hand) {',
        '        left[x]++;',
        '    }',
        '    for (int x : hand) {',
        '        int c = left[x];',
        '        if (c > 0) {',
        '            for (int v = x; v < x + size; v++) {',
        '                if (left.count(v) == 0) {',
        '                    return false;',
        '                }',
        '                if (left[v] < c) {',
        '                    return false;',
        '                }',
        '                left[v] -= c;',
        '            }',
        '        }',
        '    }',
        '    return true;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which card leaves you no choice?',
          answer: 'The smallest one that is left. It must be the first of its group.',
          choices: [
            { text: 'The smallest card', why: 'Nothing smaller is there that could stand before it.', right: true },
            { text: 'The most frequent card', why: 'It can stand at different places in its groups.' },
            { text: 'The first card in your hand', why: 'The order in the hand has no meaning.' }
          ],
          code: ['the smallest card left starts a group; take that group away; repeat'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Go to the next smallest number that still has cards, and take away the groups that start there.',
          choices: [
            { text: 'Next smallest number, take its groups away', why: 'Each time the choice is forced again.', right: true },
            { text: 'Try all groups that contain this number', why: 'Only one kind of group is possible.' },
            { text: 'Remove one card at a time', why: 'Whole groups go at once.' }
          ],
          code: ['for each number x from small to large:', '  if cards of x are left, groups start here', '  take away the cards these groups need'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The number $4$ still has $2$ cards, and the size is $3$. What do you need?',
          answer: 'Two fives and two sixes, for two groups $4, 5, 6$.',
          choices: [
            { text: 'Two $5$s and two $6$s', why: 'Both $4$s must start a group of their own.', right: true },
            { text: 'One $5$ and one $6$', why: 'Then one of the $4$s stays alone.' },
            { text: 'Any four cards', why: 'The numbers must follow each other.' }
          ],
          code: ['for each number x from small to large:', '  c = cards of x that are left', '  take c cards from each of x, x + 1, ..., x + size - 1'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How do you keep track of the cards?',
          answer: 'With a tally: for each number, how many cards are left.',
          choices: [
            { text: 'How many of each number are left', why: 'Taking a group away means lowering a few counts.', right: true },
            { text: 'The groups that are finished', why: 'Nobody asks for them.' },
            { text: 'The place of each card in the hand', why: 'Equal cards are all the same.' }
          ],
          code: ['procedure canGroup(hand, size):', '  sort hand', '  left = empty map', '  for each x in hand:', '    left[x] = left[x] + 1', 'for each number x from small to large:', '  c = cards of x that are left', '  take c cards from each of x, x + 1, ..., x + size - 1'],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '5. The decision (condition)',
          question: '$4$ has two cards left, but there is only one $5$. What does that mean?',
          answer: 'One of the $4$s cannot be placed. The answer is "no" at once.',
          choices: [
            { text: 'Return false', why: 'The $4$s have no other way to be used.', right: true },
            { text: 'Make a shorter group', why: 'All groups must have the same size.' },
            { text: 'Go on with the next number', why: 'The lonely $4$ would stay behind.' }
          ],
          code: ['procedure canGroup(hand, size):', '  if length of hand % size != 0:', '    return false', '  sort hand', '  left = empty map', '  for each x in hand:', '    left[x] = left[x] + 1', '  for each x in hand:', '    c = left[x]', '    if c > 0:', '      for v from x to x + size - 1:', '        if v is not in left:', '          return false', '        if left[v] < c:', '          return false', '        left[v] = left[v] - c', '  return true'],
          added: [1, 2, 8, 9, 10, 11, 12, 13, 14, 15, 16]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'There are $8$ cards and the size is $3$. What do you know?',
          answer: 'It cannot work, because $8$ is not a multiple of $3$.',
          choices: [
            { text: 'The answer is no, without looking at the cards', why: 'Two cards would always be left over.', right: true },
            { text: 'Two groups and two single cards are fine', why: 'All cards must be used.' },
            { text: 'It depends on the numbers', why: 'The numbers make no difference here.' }
          ],
          code: ['procedure canGroup(hand, size):', '  if length of hand % size != 0:', '    return false', '  sort hand', '  left = empty map', '  for each x in hand:', '    left[x] = left[x] + 1', '  for each x in hand:', '    c = left[x]', '    if c > 0:', '      for v from x to x + size - 1:', '        if v is not in left:', '          return false', '        if left[v] < c:', '          return false', '        left[v] = left[v] - c', '  return true'],
          added: [1, 2]
        }
      ],
      generateSteps({ hand, size }) {
        const cards = [...hand].sort((a, b) => a - b);
        const steps = [];
        const names = [...new Set(cards)];
        const left = new Map();
        cards.forEach((x) => left.set(x, (left.get(x) || 0) + 1));
        const groups = [];
        let asks = 0;
        const push = (hot, o) => steps.push({ items: tiles(cards), active: cards.map((_, i) => i).filter((i) => hot.includes(cards[i])), trays: [tray('cards left', names.map((x) => `${x}: ${left.get(x)}x`), hot.map((x) => names.indexOf(x)).filter((i) => i >= 0)), tray('groups', groups)], vars: { size, groups: groups.length }, ...o });
        if (hand.length % size) {
          push([], { say: `There are ${hand.length} cards, and each group takes ${size}.`, pseudoLine: [1, 2], cppLine: [6, 7], ask: ask(`${hand.length} cards are to be divided into groups of ${size}. What follows?`, ['It cannot work', `${hand.length} is not a multiple of ${size}.`, true], ['It depends on the numbers', 'Some cards are left over in any case.'], ['The last group is smaller', 'All groups must have the same size.']) });
          push([], { say: 'Some cards would always be left over. The answer is false.', pseudoLine: [1, 2], cppLine: [6, 7], result: false });
          return steps;
        }
        push([], { say: 'Sort the cards and count how many there are of each number.', pseudoLine: [3, 4, 5, 6], cppLine: [9, 10, 11, 12] });
        for (const x of names) {
          const c = left.get(x);
          if (!c) continue;
          const need = Array.from({ length: size }, (_, i) => x + i);
          if (asks < 3) {
            asks++;
            push([x], {
              say: `The smallest number left is ${x}, with ${c} ${c === 1 ? 'card' : 'cards'}.`, pseudoLine: [8, 9], cppLine: [15, 16],
              ask: ask(`The smallest number left is ${x}, ${c} ${c === 1 ? 'time' : 'times'}, and groups have the size ${size}. What must happen?`,
                [`${c} ${c === 1 ? 'group' : 'groups'} ${need.join(', ')}`, `Each ${x} has to start a group.`, true], [`${c} ${c === 1 ? 'group' : 'groups'} ${need.map((v) => v - 1).join(', ')}`, `There is no ${x - 1} left.`], [`${c + 1} groups ${need.join(', ')}`, `There ${c === 1 ? 'is only 1 card' : `are only ${c} cards`} with ${x}.`])
            });
          }
          for (const v of need) {
            const have = left.get(v) || 0;
            if (have < c) {
              push([v], { say: have ? `${c} cards with ${v} are needed, but only ${have} ${have === 1 ? 'is' : 'are'} left.` : `A card with ${v} is needed, but none is left.`, pseudoLine: [11, 12, 13, 14], cppLine: [18, 19, 21, 22] });
              push([v], { say: `The ${x} cannot be placed. The answer is false.`, pseudoLine: [11, 12, 13, 14], cppLine: [18, 19, 21, 22], result: false });
              return steps;
            }
            left.set(v, have - c);
          }
          for (let i = 0; i < c; i++) groups.push(need.join('-'));
          push(need, { say: `Take away ${c} ${c === 1 ? 'group' : 'groups'} ${need.join(', ')}.`, pseudoLine: [10, 15], cppLine: [17, 24] });
        }
        push([], { say: `All cards are used, in ${groups.length} ${groups.length === 1 ? 'group' : 'groups'}. The answer is true.`, pseudoLine: 16, cppLine: 28, result: true });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting to check that the number of cards is a multiple of the size.',
    'Starting a group with a card from the middle, where there is still a choice.',
    'Going to the next number that exists instead of the next number in the row. After $4$ must come $5$, not $6$.'
  ],
  quiz: [
    {
      q: 'The cards are $1, 2, 3, 4$ and the size is $2$. Does it work?',
      choices: [
        { text: 'It does: $1, 2$ and $3, 4$', why: 'The 1 needs the 2, and the rest is a group.', right: true },
        { text: 'It does not, because $2$ and $3$ belong together', why: 'The 2 is needed by the 1.' },
        { text: 'It does not, because the size must be $4$', why: 'Any size that divides the number of cards is possible.' }
      ]
    },
    {
      q: 'The size is $1$. When does it work?',
      choices: [
        { text: 'Always', why: 'Each card is a group of its own.', right: true },
        { text: 'Only if all cards differ', why: 'Equal cards form separate groups.' },
        { text: 'Never', why: 'A single number is a run of length 1.' }
      ]
    },
    {
      q: 'The cards are $2, 2, 3, 4, 4, 5$ and the size is $3$. Does it work?',
      choices: [
        { text: 'It does not', why: 'Two groups must start with 2, but there is only one 3.', right: true },
        { text: 'It does', why: 'Then each 2 would need a 3.' },
        { text: 'Only after sorting', why: 'Sorting does not add a missing card.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log n)$',
    timeExplain: 'Sorting the $n$ cards takes the most time. After that, each card is taken away once.',
    space: '$O(n)$',
    spaceExplain: 'The tally of the numbers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/hand-of-straights',
    blog: null
  }
};
