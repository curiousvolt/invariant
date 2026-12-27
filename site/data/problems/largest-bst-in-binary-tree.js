// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

// The input lists the tree row by row: the children of position i are at 2i + 1 and 2i + 2, and null means "no node".
const has = (a, i) => i < a.length && a[i] !== null && a[i] !== undefined;
const draw = (a, tags, more = {}) => {
  const ids = a.map((_, i) => i).filter((i) => has(a, i));
  return { layout: 'tree', directed: false, nodes: ids.map((i) => ({ id: `t${i}`, val: a[i], ...(tags.has(i) ? { tag: `${tags.get(i)}` } : {}) })), edges: ids.filter((i) => i > 0).map((i) => ({ from: `t${(i - 1) >> 1}`, to: `t${i}`, side: i % 2 ? 'L' : 'R' })), ...more };
};
const part = (a, i) => (has(a, i) ? [i, ...part(a, 2 * i + 1), ...part(a, 2 * i + 2)] : []);

const plan = [
  'procedure largest(root):',
  '  return size of measure(root)',
  '',
  'procedure measure(node):   // gives (size, min, max)',
  '  if node is null: return (0, +infinity, -infinity)',
  '  l = measure(node.left), r = measure(node.right)',
  '  if l.max < node.val and node.val < r.min:',
  '    return (l.size + r.size + 1, min(l.min, node.val), max(r.max, node.val))',
  '  return (max(l.size, r.size), -infinity, +infinity)'
];

export default {
  slug: 'largest-bst-in-binary-tree',
  topic: 'bst',
  title: 'Largest BST in Binary Tree',
  summary: 'A binary tree need not be a search tree as a whole, but parts of it may be. A part is a node with everything below it. How many nodes has the largest part that is a search tree?',
  defaultInput: { root: [10, 5, 15, 1, 8, 7, 20] },
  extraInputs: [{ root: [4, 2, 6, 1, 3] }, { root: [1] }, { root: [] }, { root: [2, 3, 1] }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const root = [];
    for (const v of pool.slice(0, 8)) {
      let i = 0;
      while (has(root, i)) i = 2 * i + (v < root[i] ? 1 : 2);
      if (i < 15) root[i] = v;
    }
    const ids = root.map((_, i) => i).filter((i) => has(root, i)).sort(() => Math.random() - 0.5);
    if (Math.random() < 0.8 && ids.length > 1) [root[ids[0]], root[ids[1]]] = [root[ids[1]], root[ids[0]]];
    return { root: Array.from(root, (v) => v ?? null) };
  },
  expected({ root }) {
    const walk = (i) => (has(root, i) ? [...walk(2 * i + 1), root[i], ...walk(2 * i + 2)] : []);
    return Math.max(0, ...root.map((_, i) => walk(i)).filter((w) => w.every((v, k) => !k || w[k - 1] < v)).map((w) => w.length));
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <vector>',
    'TreeNode* grow(int depth, int low, int high) { if (!depth || rand() % 5 == 0 || high - low < 2) return nullptr; int v = low + 1 + rand() % (high - low - 1); TreeNode* x = new TreeNode(v); x->left = grow(depth - 1, low, v); x->right = grow(depth - 1, v, high); if (rand() % 12 == 0) x->val += rand() % 41 - 20; return x; }',
    'void walk(TreeNode* x, std::vector<int>& w) { if (!x) return; walk(x->left, w); w.push_back(x->val); walk(x->right, w); }',
    'int slow(TreeNode* x) {',
    '  if (!x) return 0;',
    '  std::vector<int> w;',
    '  walk(x, w);',
    '  bool ok = true;',
    '  for (size_t i = 1; i < w.size(); ++i) if (w[i] <= w[i - 1]) ok = false;',
    '  if (ok) return (int)w.size();',
    '  int l = slow(x->left), r = slow(x->right);',
    '  return l > r ? l : r;',
    '}',
    'int main() {',
    '  for (int t = 0; t < 3000; ++t) { TreeNode* root = grow(6, -50, 100); if (largest(root) != slow(root)) return 1; }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You could check every part from scratch. But the small parts already know nearly everything about the large ones.',
    uses: [
      { title: 'Reports from below', detail: 'Each part hands up a short report, and the node above needs nothing else.' },
      { title: 'One value for "useless"', detail: 'A clever pair of limits marks a broken part, so that no extra test is needed.' }
    ]
  },
  story: {
    title: 'Three numbers go up',
    text: 'Each boss asks both teams for a report: how many people, the smallest number, the largest number. If both teams are in order, the boss only checks two things: is the largest on my left smaller than me, and is the smallest on my right larger than me? If so, both teams and the boss together are in order, and a new report goes up. If not, the boss reports limits that nobody can ever fit. So everyone above knows that this part is broken, and only the best size so far still counts.'
  },
  guessFirst: {
    question: 'The left side and the right side of a node are both search trees. Is the whole part one, too?',
    choices: ['Only if the node fits between them', 'Always', 'Never'],
    correctIndex: 0,
    explanation: 'It must be larger than the largest on the left and smaller than the smallest on the right.'
  },
  onlyOneNote: 'Checking each part anew with limits works as well, but can take $O(n^2)$. Going from the bottom up looks at each node once.',
  approaches: [
    {
      id: 'reports-from-below',
      name: 'Size, smallest and largest from below',
      wasteful: null,
      idea: 'Go from the bottom up. Each part reports its size, its smallest and its largest value. If the node fits between both sides, the parts join. Otherwise it reports limits that nothing can fit.',
      hasCallStack: true,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <climits>',
        'using namespace std;',
        '',
        'struct TreeNode {',
        '    int val;',
        '    TreeNode* left;',
        '    TreeNode* right;',
        '    TreeNode(int v) : val(v), left(nullptr), right(nullptr) {}',
        '};',
        '',
        'struct Report {',
        '    int size;',
        '    long long low;',
        '    long long high;',
        '};',
        '',
        'Report measure(TreeNode* node) {',
        '    if (node == nullptr) {',
        '        return {0, LLONG_MAX, LLONG_MIN};',
        '    }',
        '    Report l = measure(node->left);',
        '    Report r = measure(node->right);',
        '    long long val = node->val;',
        '    if (l.high < val && val < r.low) {',
        '        return {l.size + r.size + 1, min(l.low, val), max(r.high, val)};',
        '    }',
        '    return {max(l.size, r.size), LLONG_MIN, LLONG_MAX};',
        '}',
        '',
        'int largest(TreeNode* root) {',
        '    return measure(root).size;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'When is a node with all below it a search tree?',
          answer: 'When both sides are search trees and the node fits between them.',
          choices: [
            { text: 'Both sides are fine, and the node fits between', why: 'Then the order holds everywhere.', right: true },
            { text: 'Its children are search trees', why: 'The node itself must fit, too.' },
            { text: 'The node lies between its two children', why: 'Values further down can still break the order.' }
          ],
          code: ['a part is good if both sides are good and the node fits between them'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'In which order are the parts measured?',
          answer: 'Both sides first, then the node.',
          choices: [
            { text: 'From the bottom up', why: 'The node needs the reports of both sides.', right: true },
            { text: 'From the top down', why: 'Then you would check the same nodes many times.' },
            { text: 'Level by level from the root', why: 'The reports come from below.' }
          ],
          code: ['measure(node):', '  measure the left side', '  measure the right side', '  join both reports with the node'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What must the report of the left side hold?',
          answer: 'Its size and its largest value.',
          choices: [
            { text: 'Size, smallest and largest value', why: 'Here the largest is needed. Further up the smallest may be needed.', right: true },
            { text: 'Only its size', why: 'Then you could not check whether the node fits.' },
            { text: 'All its values', why: 'Two of them are enough.' }
          ],
          code: ['measure(node):', '  l = report of the left side, r = report of the right side', '  if l.max < node.val and node.val < r.min:', '    return the size, smallest and largest of all three together', '  otherwise this part is broken: return the better size'],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What are the smallest and the largest value of a joined part?',
          answer: 'The smallest of the left side and the largest of the right side, or the node itself if a side is empty.',
          choices: [
            { text: '`min(l.min, node.val)` and `max(r.max, node.val)`', why: 'This covers empty sides.', right: true },
            { text: '`l.max` and `r.min`', why: 'Those lie next to the node, not at the ends.' },
            { text: 'Always `node.val`', why: 'The ends are further out if there are sides.' }
          ],
          code: [...plan.slice(0, 4), ...plan.slice(5, 8), '  this part is broken: return the better size, and limits that nothing fits'],
          added: [0, 1, 4, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'What does a broken part report as smallest and largest value?',
          answer: 'Minus infinity as smallest, plus infinity as largest.',
          choices: [
            { text: 'Limits that no node can fit', why: 'So every part above it is broken as well, without an extra test.', right: true },
            { text: 'Its real smallest and largest value', why: 'Then a node above might fit, though the part is broken.' },
            { text: '$0$ and $0$', why: 'Some nodes would fit that.' }
          ],
          code: [...plan.slice(0, 4), ...plan.slice(5)],
          added: [5, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'An empty side reports plus infinity as smallest. Why?',
          answer: 'So that any node fits next to it.',
          choices: [
            { text: 'It must never get in the way', why: 'Any value is below plus infinity and above minus infinity.', right: true },
            { text: 'It is broken', why: 'It is the other way round: broken parts report minus infinity as smallest.' },
            { text: 'It has very many nodes', why: 'Its size is $0$.' }
          ],
          code: plan,
          added: [4]
        }
      ],
      generateSteps({ root }) {
        const steps = [];
        const stack = [];
        const tags = new Map();
        const good = new Set();
        let [asks, best] = [0, null];
        const show = (v) => (v === -Infinity ? '-∞' : v === Infinity ? '+∞' : v);
        const text = (t) => `size ${t.size}, min ${show(t.min)}, max ${show(t.max)}`;
        const push = (i, o, vars = {}) => steps.push({ items: [], ...(root.length ? { graph: draw(root, tags, { active: i === null ? [] : [`t${i}`], done: [...good].map((x) => `t${x}`), ...(o.found ? { found: o.found } : {}) }) } : {}), callStack: [...stack], vars, say: o.say, pseudoLine: o.pseudoLine, cppLine: o.cppLine, ...(o.ask ? { ask: o.ask } : {}), ...('result' in o ? { result: o.result } : {}) });
        const measure = (i) => {
          if (!has(root, i)) return { size: 0, min: Infinity, max: -Infinity, ok: true };
          stack.push(`measure(${root[i]})`);
          const v = root[i];
          if (has(root, 2 * i + 1) || has(root, 2 * i + 2)) push(i, { say: `First measure both sides of ${v}.`, pseudoLine: 5, cppLine: [21, 22] });
          const [l, r] = [measure(2 * i + 1), measure(2 * i + 2)];
          const fits = l.max < v && v < r.min;
          const vars = { left: text(l), right: text(r) };
          const leaf = !l.size && !r.size;
          const o = { say: leaf ? `${v} has two empty sides. Any value fits between them.` : `Both reports are here. Is ${show(l.max)} < ${v} < ${show(r.min)}?`, pseudoLine: 6, cppLine: [23, 24] };
          if (asks < 3 && ((!leaf && l.ok && r.ok) || (root.length < 3 && leaf && !asks))) {
            asks++;
            const why = fits ? `${v} lies between the largest on the left and the smallest on the right.` : l.max >= v ? `${l.max} on the left is not smaller than ${v}.` : `${r.min} on the right is not larger than ${v}.`;
            o.ask = ask(`Is the part that starts at ${v} a search tree?`, ['It is', why, fits], ['It is not', why, !fits], ['It cannot be known from the reports', 'Size, smallest and largest are enough.']);
          }
          push(i, o, vars);
          const out = fits ? { size: l.size + r.size + 1, min: Math.min(l.min, v), max: Math.max(r.max, v), ok: true } : { size: Math.max(l.size, r.size), min: -Infinity, max: Infinity, ok: false };
          tags.set(i, out.size);
          if (fits) {
            good.add(i);
            if (best === null || part(root, best).length < out.size) best = i;
          }
          push(i, { say: fits ? `It fits. Report ${text(out)}.` : `${l.ok && r.ok ? 'It does not fit' : 'A side is broken, so this part is broken too'}. Report the better size ${out.size} and limits that nothing fits.`, pseudoLine: fits ? 7 : 8, cppLine: fits ? 25 : 27 }, vars);
          stack.pop();
          return out;
        };
        if (!root.length) {
          push(null, { say: 'There is no node.', pseudoLine: 4, cppLine: [18, 19], ask: ask('What size is reported?', ['0', 'An empty part has no nodes.', true], ['1', 'There is no node to count.'], ['None can be given', 'The first line of measure covers it.']) });
          push(null, { say: 'The size is 0.', pseudoLine: 1, cppLine: 31, result: 0 });
          return steps;
        }
        const size = measure(0).size;
        push(null, { say: `The largest search tree in it has ${size} ${size === 1 ? 'node' : 'nodes'}. It starts at ${root[best]}.`, pseudoLine: 1, cppLine: 31, result: size, found: part(root, best).map((x) => `t${x}`) });
        return steps;
      }
    }
  ],
  slips: [
    'Checking only the two children instead of the largest on the left and the smallest on the right.',
    'Letting a broken part report its real limits. Then a part above may look right.',
    'Forgetting the infinite limits of an empty side.'
  ],
  quiz: [
    {
      q: 'What is the smallest possible answer for a tree with nodes?',
      choices: [
        { text: '$1$', why: 'Each leaf is a search tree.', right: true },
        { text: '$0$', why: 'That is only for an empty tree.' },
        { text: '$2$', why: 'With root $2$, left $3$ and right $1$ only the leaves are good.' }
      ]
    },
    {
      q: 'A part is broken. Can a larger part above it be a search tree?',
      choices: [
        { text: 'It cannot', why: 'The broken order is inside of the larger part, too.', right: true },
        { text: 'It can, if the node above fits', why: 'The mistake below stays.' },
        { text: 'It can, if it is the root', why: 'The root is no exception.' }
      ]
    },
    {
      q: 'Why does the size still go up from a broken part?',
      choices: [
        { text: 'It is the best size found below, and may be the answer', why: 'It no longer means the size of the part itself.', right: true },
        { text: 'To count all nodes', why: 'Then broken parts would be counted as well.' },
        { text: 'By mistake', why: 'Without it the answer would get lost.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each node is measured once, with a few comparisons.',
    space: '$O(h)$',
    spaceExplain: 'One open call for each level. $h$ is the height.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/largest-bst-in-binary-tree',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search-trees/largest-bst-in-binary-tree'
  }
};
