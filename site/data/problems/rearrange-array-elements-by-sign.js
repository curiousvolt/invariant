import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'rearrange-array-elements-by-sign',
  topic: 'arrays',
  title: 'Rearrange array elements by sign',
  summary: 'A list has as many positive numbers as negative ones (no zeros). Reorder it so the signs take turns, positive first, and each sign keeps its original order.',
  defaultNumbers: [3, 1, -2, -5, 2, -4],
  makeInput() {
    const half = Math.random() < 0.5 ? 3 : 4;
    const arr = [];
    for (let i = 0; i < half; i++) {
      arr.push(1 + Math.floor(Math.random() * 19));
      arr.push(-(1 + Math.floor(Math.random() * 19)));
    }
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
    }
    return arr;
  },
  expected(input) {
    const ans = new Array(input.length);
    let posIdx = 0;
    let negIdx = 1;
    for (const x of input) {
      if (x > 0) {
        ans[posIdx] = x;
        posIdx += 2;
      } else {
        ans[negIdx] = x;
        negIdx += 2;
      }
    }
    return ans;
  },
  art: {
    // Shows: positives jumping to even slots (0, 2, 4) in sage and negatives jumping to odd slots (1, 3, 5) in clay
    why:
      box(14, 70, 28, 28, 'sage') +
      box(48, 70, 28, 28, 'clay') +
      box(82, 70, 28, 28, 'sage') +
      box(116, 70, 28, 28, 'clay') +
      box(150, 70, 28, 28, 'sage') +
      box(184, 70, 28, 28, 'clay') +
      label(28, 88, '+') +
      label(62, 88, '-') +
      label(96, 88, '+') +
      label(130, 88, '-') +
      label(164, 88, '+') +
      label(198, 88, '-') +
      L('M28 66Q62 28 96 66Q130 28 164 66') +
      L('M62 66Q96 36 130 66Q164 36 198 66', 'stroke-dasharray="3 3"') +
      travel('M28 66Q62 28 96 66Q130 28 164 66', 'sage', '3.0s') +
      label(110, 118, 'even slots +, odd slots -'),
    // Shows: a conveyor belt routing + items to lane 0,2,4 and - items to lane 1,3,5 in one pass
    story:
      box(16, 44, 42, 26, 'blue') +
      label(37, 61, 'input') +
      L('M58 52C88 52 94 28 124 28M58 62C88 62 94 86 124 86') +
      box(124, 16, 80, 24, 'sage') +
      box(124, 74, 80, 24, 'clay') +
      label(164, 32, '0, 2, 4 ...') +
      label(164, 90, '1, 3, 5 ...') +
      label(110, 118, 'direct stride-2 placement'),
    // Shows: the 4th positive number heading to an unknown output slot ?
    guess:
      box(18, 24, 28, 24, 'sage') +
      box(52, 24, 28, 24, 'sage') +
      box(86, 24, 28, 24, 'sage') +
      box(120, 24, 28, 24, 'blue') +
      label(32, 40, '+1') +
      label(66, 40, '+2') +
      label(100, 40, '+3') +
      label(134, 40, '+4') +
      L('M134 48V78') +
      dot(134, 78, 'clay') +
      box(94, 78, 80, 26, 'sand') +
      label(134, 95, 'index = ?') +
      label(110, 120, 'where does the 4th positive go?')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    vector<int> pos, neg;',
    '    for (int x : a) { if (x > 0) pos.push_back(x); else neg.push_back(x); }',
    '    vector<int> out(a.size());',
    '    for (size_t i = 0; i < pos.size(); ++i) { out[2 * i] = pos[i]; out[2 * i + 1] = neg[i]; }',
    '    return out;',
    '  };',
    '  vector<vector<int>> fixed = {',
    '    {},',
    '    {1, -1},',
    '    {-1, 1},',
    '    {3, 1, -2, -5, 2, -4},',
    '    {-5, -2, -1, 4, 8, 9}',
    '  };',
    '  for (const auto& a : fixed) {',
    '    if (rearrangeArray(a) != ref(a)) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    int half = 1 + rand() % 15;',
    '    vector<int> a;',
    '    for (int i = 0; i < half; ++i) {',
    '      a.push_back(1 + rand() % 50);',
    '      a.push_back(-(1 + rand() % 50));',
    '    }',
    '    for (int i = static_cast<int>(a.size()) - 1; i > 0; --i) swap(a[i], a[rand() % (i + 1)]);',
    '    if (rearrangeArray(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'If you know where each item belongs, you can put it there straight away, in one pass.',
    uses: [
      { title: 'Stereo sound', detail: 'Left and right samples are often stored taking turns: left in slots $0, 2, 4$ and right in slots $1, 3, 5$.' },
      { title: 'Taking turns between two queues', detail: 'To serve two lines of tasks in turn, while keeping each line in order, you use the same even and odd slots.' }
    ]
  },
  story: {
    title: 'Two streams into one',
    text: 'Picture two queues merging into one line, taking turns. You do not need to wait for both queues to be complete. The first from queue A goes to place $0$, its second to place $2$, and queue B fills places $1$, $3$ and so on.'
  },
  guessFirst: {
    question: 'Numbers arrive in a jumble and sit down on chairs numbered from $0$. Positive numbers must take chairs $0, 2, 4, \\dots$ and negative ones chairs $1, 3, 5, \\dots$, each in arrival order. Which chair does the $4$th positive number get?',
    choices: [
      'Chair $6$',
      'Chair $4$',
      'It depends on how many negatives came before it'
    ],
    correctIndex: 0,
    explanation: 'Positives fill chairs $0, 2, 4, 6$ in turn, so the 4th gets chair $2 \\times 3 = 6$. When the negatives arrive makes no difference.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'two-buckets',
      name: 'Split & interleave',
      wasteful: null,
      idea: 'Split the numbers into two lists, `pos` and `neg`, keeping their order. Then take them in turn: `pos[i]` goes to slot `2 * i` and `neg[i]` to slot `2 * i + 1`.',
      hasCallStack: false,
      pseudo: [
        'pos = [], neg = []',
        'for each x in nums:',
        '  if x > 0: append x to pos',
        '  else: append x to neg',
        'ans = array of size n',
        'for i from 0 to n / 2 - 1:',
        '  ans[2 * i] = pos[i]',
        '  ans[2 * i + 1] = neg[i]',
        'return ans'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> rearrangeArray(const vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    vector<int> pos, neg;',
        '    for (int x : nums) {',
        '        if (x > 0) pos.push_back(x);',
        '        else neg.push_back(x);',
        '    }',
        '    vector<int> ans(n);',
        '    for (int i = 0; i < n / 2; ++i) {',
        '        ans[2 * i] = pos[i];',
        '        ans[2 * i + 1] = neg[i];',
        '    }',
        '    return ans;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You have a mixed pile of red and black cards and must lay them red, black, red, black, keeping each colour in order. What is the easy way?',
          answer: 'Split them into a red pile and a black pile, then deal from each in turn.',
          choices: [
            { text: 'Split into two piles, then take turns', why: 'Each pile keeps the order the cards came in.', right: true },
            { text: 'Sort all the cards by number', why: 'That changes the order within each colour.' },
            { text: 'Swap neighbours until colours take turns', why: 'Swapping can change the order within a colour.' }
          ],
          code: [
            'split into pos and neg lists, then interleave them into ans'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How many times do you go through cards, and for what?',
          answer: 'Twice: one pass to split, and one pass to combine.',
          choices: [
            { text: 'Once to split, once to combine', why: 'The two lists must be ready before you combine them.', right: true },
            { text: 'Once, writing answers as you split', why: 'That is possible, but not with this two-list plan.' },
            { text: 'Once for each positive number', why: 'One walk finds them all.' }
          ],
          code: [
            'for each x in nums:',
            '  put x into pos or neg',
            'for i from 0 to n / 2 - 1:',
            '  place pos[i] and neg[i] into ans'
          ],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'In the second pass, where do `pos[1]` and `neg[1]` go?',
          answer: '`pos[1]` goes to slot `2` and `neg[1]` to slot `3`.',
          choices: [
            { text: 'Slots $2$ and $3$', why: 'Pair number i fills slots 2i and 2i + 1.', right: true },
            { text: 'Slots $1$ and $2$', why: 'Slot 1 already belongs to the first negative.' },
            { text: 'Slots $1$ and $1$', why: 'Two numbers cannot share one slot.' }
          ],
          code: [
            'for each x in nums:',
            '  if x > 0: append x to pos',
            '  else: append x to neg',
            'for i from 0 to n / 2 - 1:',
            '  ans[2 * i] = pos[i]',
            '  ans[2 * i + 1] = neg[i]'
          ],
          added: [1, 2, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What containers must exist, and when?',
          answer: 'Empty lists `pos` and `neg` before the first pass, and `ans` of size `n` (the length) before the second.',
          choices: [
            { text: 'Two empty lists, then an answer of size $n$', why: 'Lists grow as you split, and the answer has a known size.', right: true },
            { text: 'Only a counter of positives', why: 'A count does not remember the numbers themselves.' },
            { text: 'One variable for the last number read', why: 'You would lose all the earlier ones.' }
          ],
          code: [
            'pos = [], neg = []',
            'for each x in nums:',
            '  if x > 0: append x to pos',
            '  else: append x to neg',
            'ans = array of size n',
            'for i from 0 to n / 2 - 1:',
            '  ans[2 * i] = pos[i]',
            '  ans[2 * i + 1] = neg[i]'
          ],
          added: [0, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'You read a number `x`. Which single question decides where it goes?',
          answer: 'Is `x > 0`? If so it joins `pos`, otherwise `neg`.',
          choices: [
            { text: 'Is it above zero?', why: 'The sign is all that matters, since there are no zeros.', right: true },
            { text: 'Is it bigger than the previous number?', why: 'Size does not decide which list it joins.' },
            { text: 'Is its position even?', why: 'Input positions say nothing about the sign.' }
          ],
          code: [
            'pos = [], neg = []',
            'for each x in nums:',
            '  if x > 0: append x to pos',
            '  else: append x to neg',
            'ans = array of size n',
            'for i from 0 to n / 2 - 1:',
            '  ans[2 * i] = pos[i]',
            '  ans[2 * i + 1] = neg[i]'
          ],
          added: [2, 3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why does the second loop run only `n / 2` times?',
          answer: 'Each turn fills two slots, so `n / 2` turns fill all `n`. An empty input runs no turns.',
          choices: [
            { text: 'Each turn places two numbers', why: 'Half as many turns as there are slots.', right: true },
            { text: 'Only half the numbers need placing', why: 'Every number is placed, two per turn.' },
            { text: 'The negatives are placed by the first loop', why: 'The first loop only splits.' }
          ],
          code: [
            'pos = [], neg = []',
            'for each x in nums:',
            '  if x > 0: append x to pos',
            '  else: append x to neg',
            'ans = array of size n',
            'for i from 0 to n / 2 - 1:',
            '  ans[2 * i] = pos[i]',
            '  ans[2 * i + 1] = neg[i]',
            'return ans'
          ],
          added: [5, 8]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const pos = [];
        const neg = [];
        const ans = Array.from({ length: n }, (_, k) => ({ id: `r-${k}`, val: '_' }));
        const steps = [];
        const copy = (list) => list.map((it) => ({ ...it }));
        const trays = (pa = [], na = [], aa) => {
          const t = [{ label: 'pos', items: copy(pos), active: pa }, { label: 'neg', items: copy(neg), active: na }];
          if (aa) t.push({ label: 'ans', items: copy(ans), active: aa });
          return t;
        };
        const push = (o) => steps.push({ items: copy(arr), active: [], compare: [], swapping: [], sorted: [], special: {}, ...o });
        let asks = 0;

        push({ trays: trays(), say: 'First pass: split the numbers into a positive list and a negative list.', vars: { n }, pseudoLine: 0, cppLine: [4, 5] });

        for (let i = 0; i < n; i++) {
          const x = arr[i].val;
          const isPos = x > 0;
          if (asks < 3) {
            asks++;
            push({
              trays: trays(), say: `Position ${i} holds ${x}.`,
              ask: {
                q: `You read ${x}. Where does it go?`,
                choices: [
                  { text: `Add ${x} to neg`, why: isPos ? `${x} is above zero.` : `${x} is below zero.`, right: !isPos },
                  { text: `Add ${x} to pos`, why: isPos ? `${x} is above zero.` : `${x} is below zero.`, right: isPos },
                  { text: 'Put it straight into the answer', why: 'This plan builds both lists first.' }
                ]
              },
              vars: { i, x }, pseudoLine: 1, cppLine: 6, active: [i], pointers: { i }
            });
          }
          if (isPos) pos.push({ id: `p-${pos.length}`, val: x });
          else neg.push({ id: `n-${neg.length}`, val: x });
          push({ trays: isPos ? trays([pos.length - 1]) : trays([], [neg.length - 1]), say: `${x} is ${isPos ? 'positive' : 'negative'}, so it joins ${isPos ? 'pos' : 'neg'}.`, vars: { i, x }, pseudoLine: isPos ? [1, 2] : [1, 3], cppLine: isPos ? [6, 7] : [6, 8], active: [i], pointers: { i } });
        }

        for (let i = 0; i < n / 2; i++) {
          if (i === 1) {
            push({
              trays: trays([i], [i], []), say: `Second pass: the next pair is ${pos[i].val} from pos and ${neg[i].val} from neg.`,
              ask: {
                q: `Pair number ${i} (counting from 0) is next. Which two slots do they take?`,
                choices: [
                  { text: 'Slots 2 and 3', why: 'Pair i takes slots 2i and 2i + 1.', right: true },
                  { text: 'Slots 1 and 3', why: 'Those are both negative slots.' },
                  { text: 'Slots 1 and 2', why: 'Slot 1 already holds the first negative.' }
                ]
              },
              vars: { i }, pseudoLine: 5, cppLine: 11
            });
          }
          ans[2 * i] = { id: `r-${2 * i}`, val: pos[i].val };
          ans[2 * i + 1] = { id: `r-${2 * i + 1}`, val: neg[i].val };
          push({ trays: trays([i], [i], [2 * i, 2 * i + 1]), say: `Write ${pos[i].val} at slot ${2 * i} and ${neg[i].val} at slot ${2 * i + 1}.`, vars: { i, '2i': 2 * i, '2i+1': 2 * i + 1 }, pseudoLine: [6, 7], cppLine: [12, 13] });
        }

        const result = ans.map((it) => it.val);
        push({ trays: [{ label: 'ans', items: copy(ans), active: [] }], say: `Done. The new order is [${result.join(', ')}].`, vars: { n }, pseudoLine: 8, cppLine: 15, sorted: Array.from({ length: n }, (_, k) => k), result });
        return steps;
      }
    },
    {
      id: 'one-pass',
      name: 'One-pass write pointers',
      wasteful: 'Building two extra lists means a second pass, although the final slot of every number is already known when you read it.',
      idea: 'Make `ans` with $n$ slots, where $n$ is the length. Positives go to `posIdx`, which starts at `0`, and negatives to `negIdx`, which starts at `1`. Each moves on by `2`.',
      hasCallStack: false,
      pseudo: [
        'n = length of nums',
        'ans = array of size n',
        'posIdx = 0, negIdx = 1',
        'for each x in nums:',
        '  if x > 0:',
        '    ans[posIdx] = x',
        '    posIdx = posIdx + 2',
        '  else:',
        '    ans[negIdx] = x',
        '    negIdx = negIdx + 2',
        'return ans'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> rearrangeArray(const vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    vector<int> ans(n);',
        '    int posIdx = 0, negIdx = 1;',
        '    for (int x : nums) {',
        '        if (x > 0) {',
        '            ans[posIdx] = x;',
        '            posIdx += 2;',
        '        } else {',
        '            ans[negIdx] = x;',
        '            negIdx += 2;',
        '        }',
        '    }',
        '    return ans;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Chairs are numbered from $0$. Girls take even chairs and boys odd ones, in arrival order. How do you seat each guest at once?',
          answer: 'Remember the next free girl chair and the next free boy chair.',
          choices: [
            { text: 'Keep the next free chair for each group', why: 'Each guest sits at once, and the order is kept.', right: true },
            { text: 'Wait for everyone, then sort them', why: 'That works, but nobody sits until the end.' },
            { text: 'Give each guest the next chair', why: 'The seating would not take turns.' }
          ],
          code: [
            'write positives to even slots (0, 2, 4...) and negatives to odd slots (1, 3, 5...)'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How often do you need to walk through `nums`?',
          answer: 'Once. Each value `x` is written as soon as it is read.',
          choices: [
            { text: 'One walk, placing each number as read', why: 'The target slot is known straight away.', right: true },
            { text: 'Two walks, one for each sign', why: 'One walk can handle both signs.' },
            { text: 'One walk per pair', why: 'A single walk covers every pair.' }
          ],
          code: [
            'for each x in nums:',
            '  place x into its next slot in ans'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: '`posIdx` is `4` and you read a positive number. What two things happen?',
          answer: 'Write it at slot `4`, then set `posIdx` to `6`.',
          choices: [
            { text: 'Write at $4$, then move to $6$', why: 'The next positive slot is two further on.', right: true },
            { text: 'Write at $6$, then stay there', why: 'Slot 4 would be left empty.' },
            { text: 'Write at $4$, then move to $5$', why: 'Slot 5 belongs to a negative number.' }
          ],
          code: [
            'for each x in nums:',
            '  if x > 0: write x at posIdx and advance posIdx by 2',
            '  else: write x at negIdx and advance negIdx by 2'
          ],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What must be ready before the loop starts?',
          answer: '`ans` of size `n`, `posIdx = 0` and `negIdx = 1`.',
          choices: [
            { text: 'An answer list and two slot markers', why: 'One marker for each sign, starting at 0 and 1.', right: true },
            { text: 'An answer list and one marker', why: 'One marker cannot track two streams.' },
            { text: 'Two empty lists for the signs', why: 'That is the slower two-list plan.' }
          ],
          code: [
            'n = length of nums',
            'ans = array of size n',
            'posIdx = 0, negIdx = 1',
            'for each x in nums:',
            '  if x > 0: write x at posIdx and advance posIdx by 2',
            '  else: write x at negIdx and advance negIdx by 2'
          ],
          added: [0, 1, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'Can a positive and a negative ever land on the same slot?',
          answer: 'Never: `posIdx` is always even and `negIdx` always odd.',
          choices: [
            { text: 'Never, one is even and one odd', why: 'Both move by 2, so each keeps its kind.', right: true },
            { text: 'Only when the signs alternate already', why: 'Even then the slot kinds stay apart.' },
            { text: 'Sometimes, if many positives come first', why: 'posIdx moves ahead, but only on even slots.' }
          ],
          code: [
            'n = length of nums',
            'ans = array of size n',
            'posIdx = 0, negIdx = 1',
            'for each x in nums:',
            '  if x > 0:',
            '    ans[posIdx] = x',
            '    posIdx = posIdx + 2',
            '  else:',
            '    ans[negIdx] = x',
            '    negIdx = negIdx + 2'
          ],
          added: [4, 5, 6, 7, 8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The input has `n / 2` numbers of each sign. What is the last slot a negative is written to?',
          answer: 'Slot `n - 1`. Positives end at `n - 2`. An empty input writes nothing.',
          choices: [
            { text: 'Slot $n - 1$', why: 'The odd slots end at the very last one.', right: true },
            { text: 'Slot $n / 2$', why: 'Negatives use every other slot across the whole list.' },
            { text: 'Slot $n$', why: 'A list of size n has no slot n.' }
          ],
          code: [
            'n = length of nums',
            'ans = array of size n',
            'posIdx = 0, negIdx = 1',
            'for each x in nums:',
            '  if x > 0:',
            '    ans[posIdx] = x',
            '    posIdx = posIdx + 2',
            '  else:',
            '    ans[negIdx] = x',
            '    negIdx = negIdx + 2',
            'return ans'
          ],
          added: [10]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const ans = Array.from({ length: n }, (_, k) => ({ id: `r-${k}`, val: '_' }));
        const steps = [];
        const copy = (list) => list.map((it) => ({ ...it }));
        const trays = (act = []) => [{ label: 'ans', items: copy(ans), active: act }];
        const push = (o) => steps.push({ items: copy(arr), active: [], compare: [], swapping: [], sorted: [], special: {}, ...o });
        let asks = 0;
        let posIdx = 0;
        let negIdx = 1;

        push({ trays: trays(), say: 'Make an empty answer. Positives will start at slot 0 and negatives at slot 1.', vars: { n, posIdx, negIdx }, pseudoLine: [0, 1, 2], cppLine: [4, 5, 6] });

        for (let i = 0; i < n; i++) {
          const x = arr[i].val;
          const isPos = x > 0;
          const done = Array.from({ length: i + 1 }, (_, k) => k);
          if (asks < 3) {
            asks++;
            push({
              trays: trays(), say: `Position ${i} holds ${x}. posIdx is ${posIdx} and negIdx is ${negIdx}.`,
              ask: {
                q: `Where do you put ${x}?`,
                choices: [
                  { text: `At negIdx, slot ${negIdx}`, why: isPos ? `${x} is positive, so it uses posIdx.` : `${x} is negative, so it takes the next odd slot.`, right: !isPos },
                  { text: 'Nowhere yet, wait for a partner', why: 'Its slot is already known, so there is nothing to wait for.' },
                  { text: `At posIdx, slot ${posIdx}`, why: isPos ? `${x} is positive, so it takes the next even slot.` : `${x} is negative, so it uses negIdx.`, right: isPos }
                ]
              },
              vars: { n, i, x, posIdx, negIdx }, pseudoLine: 4, cppLine: 8, active: [i], pointers: { i }
            });
          }
          const slot = isPos ? posIdx : negIdx;
          ans[slot] = { id: `r-${slot}`, val: x };
          if (isPos) posIdx += 2;
          else negIdx += 2;
          push({ trays: trays([slot]), say: `Write ${x} at slot ${slot}, then move ${isPos ? 'posIdx' : 'negIdx'} to ${slot + 2}.`, vars: { n, i, x, posIdx, negIdx }, pseudoLine: isPos ? [4, 5, 6] : [7, 8, 9], cppLine: isPos ? [8, 9, 10] : [11, 12, 13], active: [i], sorted: done, pointers: { i } });
        }

        const result = ans.map((it) => it.val);
        push({ trays: trays(), say: `Done in one pass: [${result.join(', ')}].`, vars: { n, posIdx, negIdx }, pseudoLine: 10, cppLine: 16, sorted: Array.from({ length: n }, (_, k) => k), result });
        return steps;
      }
    }
  ],
  slips: [
    'Moving `posIdx` or `negIdx` by $1$ instead of $2$, which runs into the slots of the other sign.',
    'Swapping numbers around inside the input without care, which breaks the original order within a sign.',
    'Starting `negIdx` at `0`. Both signs then write into the same even slots and overwrite each other.'
  ],
  quiz: [
    {
      q: 'What is the answer for [-1, -2, 5, 6]?',
      choices: [
        { text: '$[5, -1, 6, -2]$', why: 'Positive first, and both signs keep their original order.', right: true },
        { text: '$[-1, 5, -2, 6]$', why: 'The answer must start with a positive number.' },
        { text: '$[6, -2, 5, -1]$', why: 'That reverses the order inside each sign.' }
      ]
    },
    {
      q: 'The input is an empty list. What does the one-pass method return?',
      choices: [
        { text: 'An empty list', why: 'The answer has size 0 and the loop never runs.', right: true },
        { text: 'A list holding one $0$', why: 'The answer is made with the same size as the input.' },
        { text: 'It crashes on slot $1$', why: 'negIdx is 1, but nothing is ever written there.' }
      ]
    },
    {
      q: 'Someone gives $[1, 2, 3, -4]$, breaking the equal-count promise. What goes wrong in the one-pass code?',
      choices: [
        { text: 'The third positive is written past the end', why: 'It aims at slot 4, and the last slot is 3.', right: true },
        { text: 'It sorts the numbers instead', why: 'The code never compares numbers with each other.' },
        { text: 'The code skips the extra positives', why: 'There is no check that would skip them.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each of the $n$ numbers is read once and written to its final place. The two-list way also takes $O(n)$, with one extra pass.',
    space: '$O(n)$',
    spaceExplain: 'The answer needs a second list as long as the input.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/rearrange-array-elements-by-sign',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/rearrange-array-elements-by-sign'
  }
};
