// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure largestXor(nums):',
  '  put all numbers into a trie of bits, the highest bit first',
  '  best = 0',
  '  for each x in nums:',
  '    node = root, value = 0',
  '    for each bit i from high to low:',
  '      want = the opposite of bit i of x',
  '      if node has the child want:',
  '        set bit i in value, node = child want',
  '      else:',
  '        node = the other child',
  '    best = max(best, value)',
  '  return best'
];

// The tree as a picture. Below each last node stands the number.
const picture = (root, active = [], found = []) => {
  const nodes = [];
  const edges = [];
  const go = (node) => {
    nodes.push({ id: node.id, val: node.c, ...(node.num === undefined ? {} : { tag: `${node.num}` }) });
    for (const c of [0, 1]) {
      if (!node.child[c]) continue;
      edges.push({ from: node.id, to: node.child[c].id, ...(active.includes(node.child[c].id) && active.includes(node.id) ? { tone: 'sage' } : {}) });
      go(node.child[c]);
    }
  };
  go(root);
  return { layout: 'tree', nodes, edges, active: active.slice(-1), done: active.slice(0, -1), found };
};
const bits = (v, top) => v.toString(2).padStart(top + 1, '0');

export default {
  slug: 'maximum-xor-of-two-numbers-in-an-array',
  topic: 'tries',
  title: 'Maximum XOR of two numbers in an array',
  summary: 'Pick two numbers from the list `nums` so that their XOR is as large as possible. XOR has a $1$ in each place where the bits of the two numbers differ. What is the largest value you can get?',
  defaultInput: { nums: [3, 5, 1, 6] },
  extraInputs: [{ nums: [4] }, { nums: [2, 2] }, { nums: [0, 7, 3] }, { nums: [1, 2] }],
  makeInput() {
    const pool = Array.from({ length: 8 }, (_, i) => i).sort(() => Math.random() - 0.5);
    return { nums: pool.slice(0, 3 + Math.floor(Math.random() * 2)) };
  },
  expected({ nums }) {
    let best = 0;
    for (const a of nums) for (const b of nums) best = Math.max(best, a ^ b);
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 1000; ++t) {',
    '    vector<int> a(1 + rand() % 12);',
    '    int limit = t % 2 ? 20 : 2000000000;',
    '    for (int& x : a) x = rand() % limit;',
    '    int best = 0;',
    '    for (int x : a) for (int y : a) best = max(best, x ^ y);',
    '    if (largestXor(a) != best) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You have a number and look for its best partner. You need not try all of them: the bits tell you where to look.',
    uses: [
      { title: 'A greedy walk that is right', detail: 'You take the best choice in each place. This works because a high bit is worth more than all lower ones together.' },
      { title: 'Finding addresses', detail: 'Routers on the internet store address beginnings bit by bit in such trees, and look for the longest one that fits.' }
    ]
  },
  story: {
    title: 'The partner who is most different',
    text: 'Each number is a row of answers: yes, no, yes. You look for the partner who answers as differently as possible, and the first questions count most. All people stand in a building with a fork for each question: "no" to the left, "yes" to the right. You go in with your own row of answers. If your answer is "yes", you want to turn left, to "no". Is somebody there? Good, you have won this place. Is nobody there? Then you must go the other way and win nothing here. At the end you stand in front of the best partner.'
  },
  guessFirst: {
    question: 'Your number is $101$ in bits. Which partner would be perfect?',
    choices: ['$010$', '$101$', '$111$'],
    correctIndex: 0,
    explanation: 'It differs in each place, so the XOR is $111$. If it is not there, you look for the next best.'
  },
  onlyOneNote: 'You can also fix the answer bit by bit from the top and check with a set whether two beginnings fit. That needs no tree.',
  approaches: [
    {
      id: 'trie-of-bits',
      name: 'A trie of bits',
      wasteful: null,
      idea: 'Put all numbers into a tree with a fork for each bit. For each number, walk down and take the opposite bit whenever it is there.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <vector>',
        'using namespace std;',
        '',
        'struct Node {',
        '    Node* child[2] = {};',
        '};',
        '',
        'int largestXor(vector<int> nums) {',
        '    Node* root = new Node();',
        '    for (int x : nums) {',
        '        Node* node = root;',
        '        for (int i = 30; i >= 0; i--) {',
        '            int bit = (x >> i) & 1;',
        '            if (!node->child[bit]) node->child[bit] = new Node();',
        '            node = node->child[bit];',
        '        }',
        '    }',
        '    int best = 0;',
        '    for (int x : nums) {',
        '        Node* node = root;',
        '        int value = 0;',
        '        for (int i = 30; i >= 0; i--) {',
        '            int want = 1 - ((x >> i) & 1);',
        '            if (node->child[want]) {',
        '                value = value | (1 << i);',
        '                node = node->child[want];',
        '            } else {',
        '                node = node->child[1 - want];',
        '            }',
        '        }',
        '        best = max(best, value);',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does the best partner of $x$ look like?',
          answer: 'It differs from $x$ in the highest places, if possible.',
          choices: [
            { text: 'It differs in high places first', why: 'One high place is worth more than all lower ones together.', right: true },
            { text: 'It is the largest number', why: 'If $x$ is large itself, the large bits cancel out.' },
            { text: 'It differs in as many places as possible', why: 'One high place beats many low ones.' }
          ],
          code: ['for each number, find the partner that differs in the highest places'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats for each number?',
          answer: 'Walk down the tree, one step for each bit.',
          choices: [
            { text: 'One walk from the root, bit by bit', why: 'It takes as many steps as there are bits, however many numbers there are.', right: true },
            { text: 'One look at each other number', why: 'That is the slow way with all pairs.' },
            { text: 'One round for each number that is larger', why: 'The partner may also be smaller.' }
          ],
          code: ['put all numbers into a trie of bits', 'for each x in nums:', '  walk down from the highest bit and look for its best partner'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Bit $i$ of $x$ is $1$. Which child do you want?',
          answer: 'The child $0$, for different bits give a $1$.',
          choices: [
            { text: 'Child $0$', why: 'Then the XOR has a $1$ at this place.', right: true },
            { text: 'Child $1$', why: 'Equal bits give $0$.' },
            { text: 'It does not matter', why: 'This place is worth more than all that follow.' }
          ],
          code: ['put all numbers into a trie of bits', 'for each x in nums:', '  for each bit i from high to low:', '    go to the child with the opposite bit, if it is there', '    then bit i of the value is 1'],
          added: [2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you carry along?',
          answer: 'The place in the tree, the value for this $x$, and the best value of all.',
          choices: [
            { text: '`node`, `value` and `best`', why: 'The partner itself is not needed, only the XOR.', right: true },
            { text: 'The best pair', why: 'Only the value is asked for.' },
            { text: 'All values', why: 'Only the largest one counts.' }
          ],
          code: [plan[0], plan[1], plan[2], plan[3], plan[4], plan[5], '      go to the child with the opposite bit, if it is there', '      then set bit i in value', plan[11], plan[12]],
          added: [0, 2, 4, 8, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'The child you want is missing. What now?',
          answer: 'Go to the other child. This place gives $0$.',
          choices: [
            { text: 'Take the other child and win nothing here', why: 'It must be there, for all numbers have equally many bits.', right: true },
            { text: 'Stop the walk', why: 'The lower places can still give something.' },
            { text: 'Go back up', why: 'The places above are worth more, so you keep them.' }
          ],
          code: plan,
          added: [6, 7, 8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why does each number get the same number of bits, with zeros in front?',
          answer: 'So that the same depth always means the same place.',
          choices: [
            { text: 'So that depth and place fit together', why: '$1$ and $6$ become $001$ and $110$.', right: true },
            { text: 'To save room', why: 'It costs a few more nodes.' },
            { text: 'Because numbers have no zeros', why: 'Zeros in front change nothing about the value.' }
          ],
          code: plan,
          added: [1]
        }
      ],
      generateSteps({ nums }) {
        const steps = [];
        const top = Math.max(1, Math.max(...nums).toString(2).length - 1);
        let made = 0;
        const fresh = (c) => ({ id: `n${made++}`, c, child: [] });
        const root = fresh('•');
        const items = nums.map((val, id) => ({ id, val }));
        let best = null;
        const push = (k, active, o) => steps.push({ items, active: k === null ? [] : [k], graph: picture(root, active, o.hit ?? []), vars: best === null ? {} : { best }, ...o, hit: undefined });
        push(null, [root.id], { say: `Write all numbers with ${top + 1} bits. The bits above are 0 in all of them.`, pseudoLine: 1, cppLine: 9 });
        nums.forEach((x, k) => {
          let node = root;
          const path = [root.id];
          for (let i = top; i >= 0; i--) { const b = (x >> i) & 1; node.child[b] = node.child[b] ?? fresh(b); node = node.child[b]; path.push(node.id); }
          node.num = x;
          push(k, path, { say: `Put in ${x}, which is ${bits(x, top)}.`, pseudoLine: 1, cppLine: [10, 11, 12, 13, 14, 15] });
        });
        best = 0;
        let asks = 0;
        nums.forEach((x, k) => {
          let node = root;
          let value = 0;
          const path = [root.id];
          push(k, path, { say: `Look for the best partner of ${x}, which is ${bits(x, top)}.`, vars: { best, x, value }, pseudoLine: [3, 4], cppLine: [19, 20, 21] });
          for (let i = top; i >= 0; i--) {
            const want = 1 - ((x >> i) & 1);
            const there = !!node.child[want];
            const o = { say: `Bit ${i} of ${x} is ${1 - want}, so ${want} would be best.`, vars: { best, x, i, want, value }, pseudoLine: [5, 6], cppLine: [22, 23] };
            if (asks < 3 && ((asks < 1 && there) || (asks === 1 && !there) || (k === nums.length - 1 && i === 0))) {
              asks++;
              o.ask = ask('Where do you go, and what does this place give?', [there ? `To ${want}, it gives ${1 << i}` : `To ${1 - want}, it gives 0`, there ? 'The child is there, and the bits differ.' : `There is no child ${want} here, so the bits are equal.`, true], [there ? `To ${1 - want}, it gives 0` : `To ${want}, it gives ${1 << i}`, there ? 'You need not give up this place.' : `There is no child ${want} here.`], ['Nowhere, the walk ends', 'All numbers have the same number of bits.']);
            }
            push(k, path, o);
            const b = there ? want : 1 - want;
            node = node.child[b];
            path.push(node.id);
            if (there) value |= 1 << i;
            push(k, path, { say: there ? `It is there. Go to ${want} and win ${1 << i}. The value is ${value}.` : `There is no ${want}. Go to ${1 - want} and win nothing here.`, vars: { best, x, i, want, value }, pseudoLine: there ? [7, 8] : [9, 10], cppLine: there ? [24, 25, 26] : [27, 28] });
          }
          const old = best;
          best = Math.max(best, value);
          push(k, path, { hit: [node.id], say: `The best partner of ${x} is ${node.num}: ${x} XOR ${node.num} = ${value}. ${best > old ? `best is now ${best}.` : `best stays ${best}.`}`, vars: { best, x, value }, pseudoLine: 11, cppLine: 31 });
        });
        push(null, [], { say: `All numbers are done. The largest XOR is ${best}.`, pseudoLine: 12, cppLine: 33, result: best });
        return steps;
      }
    }
  ],
  slips: [
    'Starting with the lowest bit. Then a small gain can cost a large one.',
    'Leaving out the zeros in front. Then places at the same depth do not fit together.',
    'Taking the largest and the smallest number. That is not always the best pair.'
  ],
  quiz: [
    {
      q: 'All numbers in the list are equal. What is the answer?',
      choices: [
        { text: '$0$', why: 'Equal numbers never differ in any place.', right: true },
        { text: 'The number itself', why: 'For that the partner would have to be $0$.' },
        { text: 'Twice the number', why: 'XOR is not a sum.' }
      ]
    },
    {
      q: 'There are $n$ numbers with $31$ bits. How many steps do all walks take together?',
      choices: [
        { text: 'About $31 \\cdot n$', why: 'One step per bit and number.', right: true },
        { text: 'About $n^2$', why: 'That is what trying all pairs would take.' },
        { text: 'About $2^{31}$', why: 'You never walk through the whole tree.' }
      ]
    },
    {
      q: 'Why may you decide each place at once, without looking at the lower ones?',
      choices: [
        { text: 'A $1$ here is worth more than all lower places together', why: 'So a partner with a $1$ here always beats one without.', right: true },
        { text: 'The lower places are always equal', why: 'They can differ or not.' },
        { text: 'You may not, it is only a guess', why: 'The result is always right.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot 31)$',
    timeExplain: 'Putting in and walking takes one step per bit, for each number.',
    space: '$O(n \\cdot 31)$',
    spaceExplain: 'At most one node for each bit of each number.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/maximum-xor-of-two-numbers-in-an-array',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/tries/maximum-xor-of-two-numbers-in-an-array'
  }
};
