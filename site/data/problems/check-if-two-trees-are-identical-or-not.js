// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

// The input lists a tree row by row: the children of position i are at 2i + 1 and 2i + 2, and null means "no node".
const has = (a, i) => i < a.length && a[i] !== null && a[i] !== undefined;

// Both trees side by side: depth sets the height, the inorder place sets the column.
const twoTrees = (p, q, at, done) => {
  const place = (a, name, from) => {
    const ids = [];
    const walk = (i) => { if (!has(a, i)) return; walk(2 * i + 1); ids.push(i); walk(2 * i + 2); };
    walk(0);
    return ids.map((i, k) => ({ id: `${name}${i}`, val: a[i], x: Math.round(from + (ids.length > 1 ? (44 * k) / (ids.length - 1) : 22)), y: Math.floor(Math.log2(i + 1)) * 28 }));
  };
  const link = (a, name) => a.map((_, i) => i).filter((i) => i > 0 && has(a, i)).map((i) => ({ from: `${name}${(i - 1) >> 1}`, to: `${name}${i}` }));
  const mark = (i) => [...(has(p, i) ? [`p${i}`] : []), ...(has(q, i) ? [`q${i}`] : [])];
  return { layout: 'free', directed: false, nodes: [...place(p, 'p', 0), ...place(q, 'q', 56)], edges: [...link(p, 'p'), ...link(q, 'q')], active: at === null ? [] : mark(at), done: done.flatMap(mark) };
};

const plan = [
  'procedure same(p, q):',
  '  if p is null or q is null:',
  '    return p == q',
  '  if p.val != q.val: return false',
  '  if not same(p.left, q.left): return false',
  '  return same(p.right, q.right)'
];

export default {
  slug: 'check-if-two-trees-are-identical-or-not',
  topic: 'binary-trees',
  title: 'Check if two trees are identical or not',
  summary: 'Two binary trees are identical if they have the same shape and the same value at each place. Are they?',
  defaultInput: { p: [1, 2, 3, null, 4, 5], q: [1, 2, 3, null, 4, 6] },
  extraInputs: [{ p: [1, 2], q: [1, null, 2] }, { p: [], q: [] }, { p: [3], q: [] }, { p: [5, 1, 8], q: [5, 1, 8] }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const p = [pool.pop()];
    for (let i = 1; i < 7; i++) p.push(p[(i - 1) >> 1] !== null && Math.random() < 0.75 ? pool.pop() : null);
    const q = [...p];
    if (Math.random() < 0.6) {
      const i = p.map((_, k) => k).filter((k) => has(p, k) && k > 0).sort(() => Math.random() - 0.5)[0];
      if (i !== undefined) {
        if (Math.random() < 0.5 && !has(p, 2 * i + 1) && !has(p, 2 * i + 2)) q[i] = null;
        else q[i] = pool.pop();
      }
    }
    for (const a of [p, q]) while (a[a.length - 1] === null) a.pop();
    return { p, q };
  },
  expected({ p, q }) {
    return Array.from({ length: Math.max(p.length, q.length) }, (_, i) => (has(p, i) ? p[i] : null) === (has(q, i) ? q[i] : null)).every(Boolean);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <string>',
    'TreeNode* grow(int depth) { if (!depth || rand() % 3 == 0) return nullptr; TreeNode* x = new TreeNode(rand() % 2); x->left = grow(depth - 1); x->right = grow(depth - 1); return x; }',
    'std::string text(TreeNode* x) { return x ? "(" + std::to_string(x->val) + text(x->left) + text(x->right) + ")" : "."; }',
    'int main() {',
    '  for (int t = 0; t < 20000; ++t) {',
    '    TreeNode *p = grow(3), *q = grow(3);',
    '    if (same(p, q) != (text(p) == text(q)) || !same(p, p)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Comparing two lists is a single loop. For two trees, the same short question is asked again for each half.',
    uses: [
      { title: 'Has anything changed?', detail: 'Programs that show pages compare the old and the new tree to find what must be drawn again.' },
      { title: 'A building block', detail: 'Finding a tree inside of another, or testing for a mirror image, uses the same procedure.' }
    ]
  },
  story: {
    title: 'Two people, two trees, one route',
    text: 'You stand at the root of one tree, a friend at the root of the other. You call out your values. If they differ, it is settled. If they are the same, both of you go left and do it again, then both go right. Sometimes one of you finds no branch. If the other finds none either, all is well there. If only one of you is missing it, the shapes differ.'
  },
  guessFirst: {
    question: 'The values in level order are the same in both trees. Are the trees identical?',
    choices: ['They are', 'Not necessarily', 'Never'],
    correctIndex: 1,
    explanation: 'The shape counts too: $2$ may hang on the left in one and on the right in the other.'
  },
  onlyOneNote: 'You can also write both trees down as texts with a mark for missing nodes, and compare the texts. That needs memory for both.',
  approaches: [
    {
      id: 'walk-together',
      name: 'Walk through both at once',
      wasteful: null,
      idea: 'Compare the two roots. If they are equal, compare the left sides with each other and the right sides with each other in the same way.',
      hasCallStack: true,
      pseudo: plan,
      cpp: [
        'struct TreeNode {',
        '    int val;',
        '    TreeNode* left;',
        '    TreeNode* right;',
        '    TreeNode(int v) : val(v), left(nullptr), right(nullptr) {}',
        '};',
        '',
        'bool same(TreeNode* p, TreeNode* q) {',
        '    if (p == nullptr || q == nullptr) {',
        '        return p == q;',
        '    }',
        '    if (p->val != q->val) {',
        '        return false;',
        '    }',
        '    if (!same(p->left, q->left)) {',
        '        return false;',
        '    }',
        '    return same(p->right, q->right);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'When are two trees identical?',
          answer: 'When the roots are equal, the left sides are identical and the right sides are too.',
          choices: [
            { text: 'Equal roots, identical left sides, identical right sides', why: 'The task contains itself, only smaller.', right: true },
            { text: 'Equal roots', why: 'The rest may differ.' },
            { text: 'The same number of nodes', why: 'Values and shape may differ.' }
          ],
          code: ['the roots are equal, and both sides are identical'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which calls does one call make?',
          answer: 'One for the two left children, one for the two right children.',
          choices: [
            { text: 'Left with left, right with right', why: 'Both walk the same route.', right: true },
            { text: 'Left with right, right with left', why: 'That tests for a mirror image.' },
            { text: 'Each child with every other', why: 'Only equal places are compared.' }
          ],
          code: ['same(p, q):', '  the values are equal', '  and same(p.left, q.left)', '  and same(p.right, q.right)'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The two values differ. What now?',
          answer: 'The answer is `false`, and nothing below matters.',
          choices: [
            { text: 'Return `false` at once', why: 'One difference is enough.', right: true },
            { text: 'Look at the children first', why: 'They cannot repair it.' },
            { text: 'Count the difference', why: 'Only yes or no is asked.' }
          ],
          code: ['procedure same(p, q):', '  if p.val != q.val: return false', '  same(p.left, q.left) must hold', '  same(p.right, q.right) must hold'],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'Nothing. The two nodes come as arguments.',
          choices: [
            { text: 'Only the two current nodes', why: 'The open calls remember the way back.', right: true },
            { text: 'All values seen', why: 'They have been compared already.' },
            { text: 'The number of equal nodes', why: 'It is not asked.' }
          ],
          code: ['procedure same(p, q):', '  if p.val != q.val: return false', '  if not same(p.left, q.left): return false', '  same(p.right, q.right) must hold'],
          added: [2]
        },
        {
          label: '5. The decision (condition)',
          question: 'The left sides are identical. What decides now?',
          answer: 'The right sides alone.',
          choices: [
            { text: 'Return what the right sides say', why: 'All else is fine already.', right: true },
            { text: 'Return `true`', why: 'The right sides may differ.' },
            { text: 'Compare the roots again', why: 'That was done first.' }
          ],
          code: ['procedure same(p, q):', ...plan.slice(3)],
          added: [3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'At least one of the two nodes is missing. When is that fine?',
          answer: 'When both are missing.',
          choices: [
            { text: '`p == q`, so both are `null`', why: 'Then both trees end at this place.', right: true },
            { text: 'Always', why: 'If only one is missing, the shapes differ.' },
            { text: 'Never', why: 'Every branch ends somewhere.' }
          ],
          code: plan,
          added: [1, 2]
        }
      ],
      generateSteps({ p, q }) {
        const steps = [];
        const stack = [];
        const done = [];
        let asks = 0;
        const name = (a, i) => (has(a, i) ? a[i] : 'null');
        const push = (at, o) => steps.push({ items: [], graph: twoTrees(p, q, at, done), callStack: [...stack], vars: {}, ...o });
        const same = (i) => {
          stack.push(`same(${name(p, i)}, ${name(q, i)})`);
          const [x, y] = [has(p, i), has(q, i)];
          if (!x || !y) {
            const o = { say: x === y ? 'Both nodes are missing.' : `Only ${x ? 'the left tree' : 'the right tree'} has a node here.`, pseudoLine: 1, cppLine: 8 };
            if (asks < 4 && (x !== y || i === 0)) {
              asks++;
              o.ask = ask(x === y ? 'Both nodes are missing. What is returned?' : `One node is ${x ? p[i] : q[i]}, the other is missing. What is returned?`, ['true', x === y ? 'Both trees end here in the same way.' : 'The shapes differ here.', x === y], ['false', x === y ? 'There is no difference here.' : 'The shapes differ here.', x !== y], ['It depends on the children', x === y ? 'There are no children.' : 'The place itself differs already.']);
            }
            push(i, o);
            push(i, { say: x === y ? 'Nothing against nothing: that fits. Return true.' : 'The shapes differ. Return false.', pseudoLine: 2, cppLine: 9 });
            stack.pop();
            return x === y;
          }
          const eq = p[i] === q[i];
          const o = { say: `Compare ${p[i]} with ${q[i]}.`, pseudoLine: 3, cppLine: 11 };
          if (asks < 3 && (!eq || asks < 1)) {
            asks++;
            o.ask = ask(`The values are ${p[i]} and ${q[i]}. What now?`, ['Compare the left children', eq ? 'So far all is equal.' : 'One difference is enough.', eq], ['Return false', eq ? 'There is no difference here.' : 'The values differ.', !eq], ['Return true', eq ? 'The children must still be compared.' : 'The values differ.']);
          }
          push(i, o);
          if (!eq) {
            push(i, { say: `${p[i]} and ${q[i]} differ. Return false.`, pseudoLine: 3, cppLine: 12 });
            stack.pop();
            return false;
          }
          done.push(i);
          push(i, { say: 'They are equal. Go left in both trees.', pseudoLine: 4, cppLine: 14 });
          if (!same(2 * i + 1)) {
            push(i, { say: `The left sides below ${p[i]} differ. Return false.`, pseudoLine: 4, cppLine: [14, 15] });
            stack.pop();
            return false;
          }
          push(i, { say: `The left sides below ${p[i]} are identical. Go right in both trees.`, pseudoLine: 5, cppLine: 17 });
          const r = same(2 * i + 2);
          push(i, { say: `The right sides below ${p[i]} ${r ? 'are identical too. Return true.' : 'differ. Return false.'}`, pseudoLine: 5, cppLine: 17 });
          stack.pop();
          return r;
        };
        const result = same(0);
        push(null, { say: result ? 'Everything fits. The trees are identical.' : 'A difference was found. The trees are not identical.', pseudoLine: 0, cppLine: 7, result });
        return steps;
      }
    }
  ],
  slips: [
    'Reading `p.val` before testing for `null`.',
    'Comparing only the values and not the shape.',
    'Returning `true` as soon as the left sides fit.'
  ],
  quiz: [
    {
      q: 'What changes to test whether one tree is the mirror image of the other?',
      choices: [
        { text: 'Compare left with right and right with left', why: 'All else stays the same.', right: true },
        { text: 'Compare the values in reverse order', why: 'The shape must be mirrored too.' },
        { text: 'Nothing', why: 'Then you would test for equality.' }
      ]
    },
    {
      q: 'The trees have $n$ and $m$ nodes. How many pairs are compared at most?',
      choices: [
        { text: 'About as many as the smaller tree has nodes', why: 'When one tree ends, the walk ends there too.', right: true },
        { text: '$n \\cdot m$', why: 'Each node meets only its own partner.' },
        { text: '$n + m$', why: 'Both walk at the same time.' }
      ]
    },
    {
      q: 'Two trees have the same inorder. Are they identical?',
      choices: [
        { text: 'Not necessarily', why: 'A chain to the left and a chain to the right can have the same inorder.', right: true },
        { text: 'They are', why: 'One order does not fix the shape.' },
        { text: 'They never are', why: 'Identical trees do have the same inorder.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each place is visited at most once, with $n$ the number of nodes of the smaller tree.',
    space: '$O(h)$',
    spaceExplain: 'One open call for each level. $h$ is the height.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/check-if-two-trees-are-identical-or-not',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/trees/check-identical-binary-trees'
  }
};
